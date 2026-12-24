# Simulação do ritmo do lote 5. Tempo em segundos. Cada área tem lodo (m²) e lixo (peças).
import random,sys
NAMES=['Calçada','Folhas','Sacolas','Garrafas','Lama','Madeira','Pneus','Metal','Concreto']
M2=[1100]+[135]*8                                    # lodo a limpar em cada lugar
PC=[0,150,350,700,1100,1500,1900,2100,2200]          # peças de lixo, as mesmas de hoje
MUD=600000/sum(M2); 
def run(cfg,policy='bom',seed=1,detail=False):
    R=random.Random(seed); c=cfg; lv=dict(T=0,F=0,V=0,M=0); mx=dict(T=c['nT'],F=c['nF'],V=c['nV'],M=c['nM']); money=t=0; m2=M2[:]; pc=PC[:]; buys=[]; bag=0; mudt=pullt=sellt=0; log=[]
    # a calçada é dividida em 8 trechos, limpos no caminho de cada área
    side=[M2[0]/8]*8
    def st(): return c['w0']*c['wg']**lv['T'], 2*c['fg']**lv['F'], (4.2*c['vg']**lv['V']), 1.6*c['vg2']**lv['V'], int(20*c['mg']**lv['M'])
    price=lambda u:c['p'+u]*c['g'+u]**lv[u]
    done=[]
    for a in range(1,9):
        res=c['res'][a-1]; sideleft=side[a-1]; mud=M2[a]; pcs=pc[a]
        while mud+sideleft>0 or pcs>0:
            w,F,v,rate,cap=st(); dt=5
            # alterna: lodo primeiro, lixo quando o lodo da área chega à metade
            if sideleft>0 or (mud>0 and (mud>M2[a]*.5 or pcs<=0)):
                r=c['res'][a-1]*(.5 if sideleft>0 else 1); sp=min(w*v*c['eff'],F*rate*c['pow']/r)*dt
                if sideleft>0: q=min(sp,sideleft); sideleft-=q
                else: q=min(sp,mud); mud-=q
                money+=q*r*c['paym']*(1+.06*(a-1)); mudt+=dt; t+=dt*max(.05,q/sp)
            else:
                n=min(F*rate/(res*c['pile'])*dt,cap-bag,pcs, rate*c['multi']*w*dt); n=max(n,0)
                tt=n/max(1e-9,min(F*rate/(res*c['pile']),rate*c['multi']*w)); pcs-=n; bag+=n; t+=tt; pullt+=tt; money+=n*res*c['payp']*(1+.06*(a-1))
                if bag>=cap-1e-6: trip=2*11/(v*1.25)+1; t+=trip; sellt+=trip; bag=0
            while 1:
                o=[u for u in lv if lv[u]<mx[u] and price(u)<=money]
                if not o: break
                if policy=='acaso': u=R.choice([u for u in lv if lv[u]<mx[u]]); 
                else: u=min([u for u in lv if lv[u]<mx[u]],key=price)
                if price(u)>money: break
                money-=price(u); lv[u]+=1; buys.append((round(t),u,lv[u]))
        t+=12; done.append(round(t/60,1))
    gaps=[b[0]-a[0] for a,b in zip(buys,buys[1:])]; late=[g for (a,g) in zip(buys,gaps) if a[0]>600]
    r=dict(min=round(t/60),primeira=buys[0][0],maiorEspera=round(max(gaps)/60,1),compras=len(buys),mud=round(mudt/t,2),puxar=round(pullt/t,2),vender=round(sellt/t,2),areas=done,lv=lv,sobra=round(money))
    if detail: r['marcos']=[b for b in buys if b[1]=='T']
    return r
CFG=dict(w0=.55,wg=1.24,nT=9,fg=1.35,nF=18,vg=1.045,vg2=1.09,nV=8,mg=1.25,nM=10,eff=.5,pow=.93,pile=.24,multi=1.7,paym=.13,payp=.04,
 res=[8,15,27,48,88,161,294,535], pT=10,gT=2.55,pF=8,gF=1.86,pV=16,gV=2.75,pM=25,gM=1.85)
if __name__=='__main__':
    for p in('bom','acaso'):
        for s in(1,2): print(p,run(CFG,p,s,p=='bom'and s==1))
