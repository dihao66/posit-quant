"""Time every caption line of the narration script against narration.mp3.

Inputs:  asr_words.json (from asr.py, word timestamps)  +  silences from ffmpeg
Output:  ../lines.json

Script characters are matched to ASR characters (t2s-normalised) with difflib;
each line's start/end is then snapped to the nearest detected pause.
"""
import difflib, json, re, subprocess, sys
from pathlib import Path
from opencc import OpenCC

HERE = Path(__file__).resolve().parent
AUDIO = HERE.parent / 'narration.mp3'
OUT = HERE.parent / 'lines.json'

# (scene, id, text). Chapter titles are read aloud, so they are lines too (kind 'chap').
SCRIPT = [
    ('open', 'o1', '各位好，我们是明数科技。'),
    ('open', 'o2', '接下来几分钟，向贵司介绍 Posit 量化投资解决方案：'),
    ('open', 'o3', '它是什么，为什么值得用，优势在哪里。'),
    ('platform', 'h1', '一 · 产品是什么'),
    ('platform', 'p1', 'Posit 是企业级数据科学平台，'),
    ('platform', 'p2', '部署在贵司内网里，覆盖从因子研究到成果投产的全过程。'),
    ('trio', 't0', '平台有三个部分。'),
    ('trio', 't1', 'Workbench 是研究工作台：打开浏览器就是统一环境，'),
    ('trio', 't1b', '大任务可以交给集群跑。'),
    ('trio', 't2', 'Connect 是发布平台：研究员自己可以发布报告、看板、模型接口，'),
    ('trio', 't2b', '定时运行，自动推送。'),
    ('trio', 't3', 'Package Manager 管包和环境：每个包从哪来、有没有漏洞都可查，'),
    ('trio', 't3b', '环境能回到任意历史日期。'),
    ('factor', 'f1', '拿一个新因子从头走一遍。'),
    ('factor', 'f2', '研究员在工作台里把因子写好，'),
    ('factor', 'f3', '十年期回测拆成几百个任务，交给集群并行跑，'),
    ('factor', 'f4', '不用等一晚上。'),
    ('review', 'r1', '结果出来生成评审报告，代码进 Git，环境锁在快照上。'),
    ('review', 'r2', '半年后复核，代码和运行环境都能原样还原。'),
    ('publish', 'u1', '评审通过，一键发布：每天盘后可以自动更新，'),
    ('publish', 'u2', '日报推送给基金经理，看板只对授权的人开放。'),
    ('daily', 'h2', '二 · 为什么值得用'),
    ('daily', 'd0', '为什么值得用？我们从贵司的日常算起。'),
    ('daily', 'd1', '新研究员入职，前面几天在搭环境，搭完才能干活；'),
    ('daily', 'd2', '在我们的平台上，账号开通就能开工。'),
    ('deliver', 'v1', '最贵的等待是交付。策略写好了，要等 IT 重写才能上线，'),
    ('deliver', 'v2', '一来一回几周就过去了，市场窗口已经改变了。'),
    ('deliver', 'v3', '在 Posit，研究员自己发布，这段等待直接没有了。'),
    ('audit', 'a1', '还有一笔隐性成本：审计问一句，这个结果用的哪版代码？'),
    ('audit', 'a2', '不少团队要到处翻。'),
    ('audit', 'a3', '平台上代码集中存放在服务器，每一步都有记录，调出来就能看。'),
    ('gain', 'g1', '对研究员，省下的是折腾环境和等交付的时间。'),
    ('gain', 'g2', '对管理层，研究留在平台上，人走了，能力还在。'),
    ('gain', 'g3', '对 IT 和合规，账号、权限、日志都是现成的，不用自己拼。'),
    ('diy', 'h3', '三 · 优势在哪里'),
    ('diy', 'x1', '优势先说和自建的差别。'),
    ('diy', 'x2', '用开源工具自己搭，但认证、审计、发布、包管理都要自己集成。'),
    ('diy', 'x3', '长期运维是持续投入，出了问题没有原厂支持。'),
    ('diy', 'x4', '这套方案把这些做成了标准产品，由原厂负责。'),
    ('secure', 's1', '安全上：平台部署在贵司自己的机房或私有云，'),
    ('secure', 's2', '支持完全离线，数据、代码、模型不出内网。'),
    ('identity', 'i1', '账号对接现有 AD 或单点登录，权限细到每个人、每份报告；'),
    ('identity', 'i2', '操作全部留痕，能接进贵司的日志审计平台。'),
    ('comply', 'c1', '对照等保 2.0 等监管要求，平台提供技术支撑。'),
    ('comply', 'c2', '最终合规认定结合贵司整体安全体系，我们会全程配合。'),
    ('bound', 'b1', '边界上也说清楚一些：平台负责投研，产出信号和报告，'),
    ('bound', 'b2', '不能替代交易执行和 OMS、EMS 这些交易系统。'),
    ('path', 'h4', '落地与下一步'),
    ('path', 'l0', '落地分三步，每步都可以停下来看看效果。'),
    ('path', 'l1', '第一步，两到四周 POC，挑一两个真实因子或策略，走通全流程。'),
    ('path', 'l2', '第二步，一到三个月团队试点，第一批日报、看板上线。'),
    ('path', 'l3', '第三步，推广到金工、风控和资产配置。'),
    ('path', 'l4', '部署、培训、技术支持，全程有人跟着。'),
    ('result', 'k1', '策略投产，从按周算到按天算，具体以 POC 评估为准。'),
    ('ask', 'q1', '如果方向合适，下次交流可以把 IT 的同事一起请来。'),
    ('ask', 'q2', '部署架构、账号对接、安全审计，'),
    ('ask', 'q3', '有他们在场才聊得透一些，POC 也能更快定下来。'),
    ('close', 'z1', '我们是明数科技，期待从一次 POC 开始。'),
]

CHAPTERS = [('', '开场', 'open'), ('01', '产品是什么', 'platform'), ('02', '为什么值得用', 'daily'),
            ('03', '优势在哪里', 'diy'), ('04', '落地与下一步', 'path')]

TOK = re.compile(r'[A-Za-z]+|\d|[\u4e00-\u9fff]')


def toks(s):
    return [t.lower() for t in TOK.findall(s)]


def silences():
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(AUDIO), '-af',
                        'silencedetect=noise=-38dB:d=0.18', '-f', 'null', '-'],
                       capture_output=True, text=True, encoding='utf-8', errors='ignore')
    st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', r.stderr)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', r.stderr)]
    h, m, s = re.findall(r'Duration: (\d+):(\d+):([\d.]+)', r.stderr)[0]
    return list(zip(st, en)), int(h) * 3600 + int(m) * 60 + float(s)


def main():
    sil, D = silences()
    cc = OpenCC('t2s')
    words = json.loads((HERE / 'asr_words.json').read_text(encoding='utf-8'))
    # spread each ASR word's span over its tokens
    at, ae = [], []
    seq = []
    for w in words:
        ts = toks(cc.convert(w['w']))
        n = len(ts)
        for k, t in enumerate(ts):
            seq.append(t)
            at.append(w['s'] + (w['e'] - w['s']) * k / n)
            ae.append(w['s'] + (w['e'] - w['s']) * (k + 1) / n)
    ref, owner = [], []
    for li, (_, _, text) in enumerate(SCRIPT):
        for t in toks(text):
            ref.append(t)
            owner.append(li)
    # map each ref token to an asr index (matched) then interpolate gaps
    mp = [None] * len(ref)
    sm = difflib.SequenceMatcher(None, ref, seq, autojunk=False)
    for a, b, n in sm.get_matching_blocks():
        for k in range(n):
            mp[a + k] = b + k
    print(f'matched {sum(m is not None for m in mp)}/{len(ref)} script tokens', file=sys.stderr)
    known = [i for i, m in enumerate(mp) if m is not None]
    ts_s, ts_e = [0.0] * len(ref), [0.0] * len(ref)
    for i in range(len(ref)):
        if mp[i] is not None:
            ts_s[i], ts_e[i] = at[mp[i]], ae[mp[i]]
            continue
        lo = max([k for k in known if k < i], default=None)
        hi = min([k for k in known if k > i], default=None)
        t0 = ae[mp[lo]] if lo is not None else 0.0
        t1 = at[mp[hi]] if hi is not None else D
        span = (hi if hi is not None else len(ref)) - (lo if lo is not None else -1)
        q = (i - (lo if lo is not None else -1)) / span
        ts_s[i] = t0 + (t1 - t0) * q
        ts_e[i] = ts_s[i] + (t1 - t0) / span

    def snap_start(t):
        c = [e for s, e in sil if abs(e - t) < 0.45]
        return min(c, key=lambda e: abs(e - t)) if c else t

    def snap_end(t):
        c = [s for s, e in sil if abs(s - t) < 0.45]
        return min(c, key=lambda s: abs(s - t)) if c else t

    lines = []
    for li, (scene, lid, text) in enumerate(SCRIPT):
        idx = [i for i, o in enumerate(owner) if o == li]
        a, b = snap_start(ts_s[idx[0]]), snap_end(ts_e[idx[-1]])
        if li == 0:
            a = 0.0
        lines.append({'id': lid, 'scene': scene, 'chap': lid.startswith('h'), 'at': round(a, 3), 'end': round(b, 3), 'text': text})
    for x, y in zip(lines, lines[1:]):
        if y['at'] < x['end']:
            y['at'] = x['end']
    for ln in lines:
        print(f"{ln['id']:4} {ln['at']:7.2f}-{ln['end']:7.2f}  {ln['text']}", file=sys.stderr)

    scenes, order = {}, []
    for ln in lines:
        if ln['scene'] not in scenes:
            order.append(ln['scene'])
            scenes[ln['scene']] = [ln['at'], ln['end']]
        scenes[ln['scene']][1] = ln['end']
    for a, b in zip(order, order[1:]):
        cut = round((scenes[a][1] + scenes[b][0]) / 2, 3)
        scenes[a][1] = cut
        scenes[b][0] = cut
    scenes[order[0]][0] = 0
    scenes[order[-1]][1] = round(D, 3)
    chapters = [{'no': no, 'title': t, 'scene': s, 'at': scenes[s][0]} for no, t, s in CHAPTERS]
    OUT.write_text(json.dumps({'duration': round(D, 3), 'scenes': scenes, 'order': order,
                               'chapters': chapters, 'lines': lines}, ensure_ascii=False, indent=1), encoding='utf-8')
    print('wrote', OUT, file=sys.stderr)


if __name__ == '__main__':
    main()
