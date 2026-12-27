import sys, traceback, builtins, time
a=sys.argv[sys.argv.index('--')+1:]
script,W,args=a[0],a[1],a[2:]
f=open(W+'/run.log','w',buffering=1,encoding='utf8')
print=lambda *x,**k: builtins.print(*x,file=f,flush=True)
t=time.time()
try: exec(compile(open(script,encoding='utf8').read(),script,'exec'),{'print':print,'W':W,'args':args,'__name__':'__main__'})
except BaseException: print(traceback.format_exc())
print('took %.1fs'%(time.time()-t)); f.close(); open(W+'/done','w').write('1')
