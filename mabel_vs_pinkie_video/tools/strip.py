"""strip.py NAME out.png ANIM [pose] [--n 12] [--beats 2] [--hpx 300] [--emo E] [--cols 6]  - an anim mode sampled over time"""
import sys, os
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sheet.py')).read().split("if __name__")[0])
if __name__ == '__main__':
    name, out, anim = sys.argv[1:4]
    args = sys.argv[4:]
    opt = dict(n=12, beats=2.0, hpx=300, cols=6, emo=None, W=1.5, H=1.25, b0=0.0)
    pose = None; i = 0
    while i < len(args):
        if args[i].startswith('--'):
            k = args[i][2:]; opt[k] = args[i + 1] if k == 'emo' else float(args[i + 1]); i += 2
        else: pose = args[i]; i += 1
    R = CUT.get_cut(name)
    cells = []
    n = int(opt['n'])
    for j in range(n):
        b = opt['b0'] + opt['beats'] * j / n
        cells.append(label(one(R, name, pose, anim, b, opt['emo'], opt['hpx'], W=opt['W'], H=opt['H']), '%s %.2f' % (anim, b)))
    sheet(cells, int(opt['cols']), out)
