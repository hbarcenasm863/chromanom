/* Genera la geometría 3D de una molécula a partir de su grafo (átomos pesados y enlaces), en el navegador.
   Sirve para mostrar en 3D lo que el estudiante dibuja en el Constructor Molecular.
   Uso:  var r = Mol3DEmbed.desdeGrafo({atoms:[{id,el,x?,y?}], bonds:[{f,t,o}]});
         r.ok → r.mol = {A:[[símbolo,x,y,z],…], B:[[a,b,orden],…], f:'C3H8O'}   (para Mol3D.visor().cargar)
         r.ok === false → r.error (valencia excedida, átomo desconocido, etc.)
   Los enlaces de orden 1.5 son aromáticos. Los hidrógenos se agregan hasta completar la valencia.
   Método: se parte del dibujo en 2D (si existe) y se relaja con un campo de fuerzas sencillo: longitudes y ángulos
   de enlace según la hibridación, repulsión entre átomos no enlazados y planaridad de los carbonos sp² y de los
   anillos aromáticos. No es un cálculo cuántico: es una geometría didáctica, con distancias cercanas a las reales. */
(function(){
var VAL={C:4,O:2,N:3,Cl:1,Br:1,F:1,I:1,H:1,S:2};
var VDW={H:1.2,C:1.7,O:1.52,N:1.55,Cl:1.75,Br:1.85,F:1.47,I:1.98,S:1.8};
var LONG={ // longitud de enlace por pareja y orden (Å)
  'C-C':[1.54,1.34,1.20,1.40],'C-H':[1.09],'C-O':[1.43,1.22],'C-N':[1.47,1.28,1.16,1.38],'H-O':[0.96],'H-N':[1.01],
  'C-Cl':[1.77],'C-Br':[1.94],'C-F':[1.35],'C-I':[2.14],'C-S':[1.82,1.60],'N-O':[1.40,1.21],'O-O':[1.48],'N-N':[1.45,1.25],'H-S':[1.34]
};
function lon(a,b,o){
  var k=[a,b].sort(function(x,y){return x==='C'?-1:y==='C'?1:x<y?-1:1;}).join('-'),t=LONG[k];
  if(!t)return 1.5;
  if(o===1.5)return t[3]||t[0];
  return t[o-1]||t[0];
}
function desdeGrafo(G){
  var n0=G.atoms.length;
  if(!n0)return {ok:false,error:'vacio'};
  var idx={},A=[],B=[],i,j;
  G.atoms.forEach(function(a,k){if(!VAL[a.el])throw 0;idx[a.id]=k;A.push({el:a.el,x:a.x,y:a.y,h:false});});
  G.bonds.forEach(function(b){B.push([idx[b.f],idx[b.t],b.o]);});
  // valencia y átomos de hidrógeno
  var uso=A.map(function(){return 0;});
  B.forEach(function(b){uso[b[0]]+=b[2];uso[b[1]]+=b[2];});
  for(i=0;i<n0;i++){
    var libre=VAL[A[i].el]-Math.round(uso[i]);
    if(libre<0)return {ok:false,error:'valencia',atomo:G.atoms[i].id,el:A[i].el};
    A[i].nh=libre;
  }
  for(i=0;i<n0;i++)for(j=0;j<A[i].nh;j++){A.push({el:'H',h:true,padre:i});B.push([i,A.length-1,1]);}
  var N=A.length,vec=A.map(function(){return [];});
  B.forEach(function(b){vec[b[0]].push(b[1]);vec[b[1]].push(b[0]);});
  // hibridación
  var hib=A.map(function(a,k){
    var o=0,dob=0,ar=false;B.forEach(function(b){if(b[0]===k||b[1]===k){if(b[2]===3)o=3;if(b[2]===2)dob++;if(b[2]===1.5)ar=true;}});
    if(o===3||dob>=2)return 1;if(dob===1||ar)return 2;return 3;});
  for(i=0;i<N;i++)if(A[i].el==='N'&&!A[i].h){vec[i].forEach(function(c){if(cCO0(c))hib[i]=2;});}
  function cCO0(c){return A[c].el==='C'&&B.some(function(b){return b[2]===2&&((b[0]===c&&A[b[1]].el==='O')||(b[1]===c&&A[b[0]].el==='O'));});}
  var ANG=A.map(function(a,k){return hib[k]===1?180:hib[k]===2?120:a.el==='O'?104.5:a.el==='N'?107:109.5;});
  // anillo más pequeño (para colocar un polígono regular cuando no hay dibujo en 2D)
  var anillo=null;
  (function(){
    for(var m=0;m<B.length&&!anillo;m++){
      var u=B[m][0],w=B[m][1];if(u>=n0||w>=n0)continue;
      var prev={},cola=[u];prev[u]=-1;
      while(cola.length){var x=cola.shift();if(x===w)break;vec[x].forEach(function(y){if(y>=n0||prev[y]!==undefined||(x===u&&y===w))return;prev[y]=x;cola.push(y);});}
      if(prev[w]!==undefined){var cam=[],c=w;while(c!==-1){cam.push(c);c=prev[c];}if(cam.length>=3&&cam.length<=8)anillo=cam;}
    }
  })();
  var sillaRing=anillo&&anillo.length===6&&anillo.every(function(k){return hib[k]===3;});
  // restricciones de distancia (enlaces y 1-3)
  var D=[];
  // C–O sencillo de un carbono que también tiene C=O (ácidos, ésteres): 1,34 Å; N unido a C=O (amidas): plano
  var cCO={};B.forEach(function(b){if(b[2]===2){var x=b[0],y=b[1];if(A[x].el==='C'&&A[y].el==='O')cCO[x]=1;if(A[y].el==='C'&&A[x].el==='O')cCO[y]=1;}});
  function longitud(b){var l=lon(A[b[0]].el,A[b[1]].el,b[2]);
    if(b[2]===1){var c=A[b[0]].el==='C'?b[0]:A[b[1]].el==='C'?b[1]:-1,o=c===b[0]?b[1]:b[0];if(c>=0&&cCO[c]&&A[o].el==='O')l=1.34;if(c>=0&&cCO[c]&&A[o].el==='N')l=1.35;}
    return l;}
  B.forEach(function(b){D.push([b[0],b[1],longitud(b),1]);});
  var conec={};B.forEach(function(b){conec[b[0]+'_'+b[1]]=conec[b[1]+'_'+b[0]]=b[2];});
  for(i=0;i<N;i++){var v=vec[i];
    for(var p=0;p<v.length;p++)for(var q=p+1;q<v.length;q++){
      var a=v[p],c=v[q],l1=lon(A[i].el,A[a].el,conec[i+'_'+a]),l2=lon(A[i].el,A[c].el,conec[i+'_'+c]),t=ANG[i]*Math.PI/180;
      D.push([a,c,Math.sqrt(l1*l1+l2*l2-2*l1*l2*Math.cos(t)),hib[i]===1?3:(sillaRing&&anillo.indexOf(i)>=0?2.5:0.6)]);}}
  // pares a 3 o más enlaces: repulsión
  var dist=[];for(i=0;i<N;i++){dist.push(new Array(N).fill(99));dist[i][i]=0;}
  B.forEach(function(b){dist[b[0]][b[1]]=dist[b[1]][b[0]]=1;});
  for(var k=0;k<N;k++)for(i=0;i<N;i++)for(j=0;j<N;j++)if(dist[i][k]+dist[k][j]<dist[i][j])dist[i][j]=dist[i][k]+dist[k][j];
  var REP=[];for(i=0;i<N;i++)for(j=i+1;j<N;j++)if(dist[i][j]>=3)REP.push([i,j,(VDW[A[i].el]+VDW[A[j].el])*0.78]);
  // planaridad: ternas de volumen cero
  var PL=[];
  for(i=0;i<N;i++)if(hib[i]===2&&vec[i].length===3&&!A[i].h)PL.push([i,vec[i][0],vec[i][1],vec[i][2],0]); // centro + 3 vecinos
  B.forEach(function(b){ // 4 átomos de un doble enlace o enlace aromático en un plano
    if(b[2]!==2&&b[2]!==1.5)return;var u=b[0],w=b[1];
    vec[u].forEach(function(a){if(a===w)return;vec[w].forEach(function(c){if(c===u||c===a)return;PL.push([a,u,w,c,1]);});});});
  // posiciones iniciales
  var tieneXY=A.slice(0,n0).every(function(a){return typeof a.x==='number'&&typeof a.y==='number';});
  var esc=1;
  if(tieneXY&&B.length){var ls=[];B.forEach(function(b){if(b[0]<n0&&b[1]<n0)ls.push(Math.hypot(A[b[0]].x-A[b[1]].x,A[b[0]].y-A[b[1]].y));});
    ls.sort(function(a,b){return a-b;});var med=ls.length?ls[Math.floor(ls.length/2)]:0;esc=med>1?1.45/med:1;}
  function inicio(semilla){
    var X=new Float64Array(3*N),s=semilla;
    function rnd(){s=(s*1664525+1013904223)%4294967296;return s/4294967296-.5;}
    var pr0,cuenta={};function ringVecino(k){for(var z=0;z<vec[k].length;z++)if(anillo.indexOf(vec[k][z])>=0)return vec[k][z];return -1;}
    var cx=0,cy=0;if(tieneXY){for(i=0;i<n0;i++){cx+=A[i].x;cy+=A[i].y;}cx/=n0;cy/=n0;}
    for(i=0;i<N;i++){
      if(i<n0&&tieneXY){X[3*i]=(A[i].x-cx)*esc;X[3*i+1]=(A[i].y-cy)*esc;X[3*i+2]=rnd()*0.5;}
      else if(anillo&&(pr0=(i>=n0?(anillo.indexOf(A[i].padre)>=0?A[i].padre:-1):ringVecino(i)))>=0){
        var px=anillo.indexOf(pr0),Rr=1.45/(2*Math.sin(Math.PI/anillo.length)),tb=2*Math.PI*px/anillo.length,sg=(cuenta[pr0]=(cuenta[pr0]||0)+1)%2?1:-1,extra=(i>=n0?0.7:1.4);
        X[3*i]=(Rr+extra)*Math.cos(tb);X[3*i+1]=(Rr+extra)*Math.sin(tb);X[3*i+2]=(A[pr0].nh>1||vec[pr0].length>3)?sg*0.9:rnd()*0.2;}
      else if(i>=n0){var pa=A[i].padre;X[3*i]=X[3*pa]+rnd()*1.6;X[3*i+1]=X[3*pa+1]+rnd()*1.6;X[3*i+2]=X[3*pa+2]+rnd()*1.6;}
      else if(tieneXY&&sillaRing&&anillo.indexOf(i)>=0){X[3*i]=(A[i].x-cx)*esc;X[3*i+1]=(A[i].y-cy)*esc;X[3*i+2]=(anillo.indexOf(i)%2?0.45:-0.45);}
      else if(anillo&&anillo.indexOf(i)>=0){var ia=anillo.indexOf(i),R=1.45/(2*Math.sin(Math.PI/anillo.length)),ta=2*Math.PI*ia/anillo.length;X[3*i]=R*Math.cos(ta);X[3*i+1]=R*Math.sin(ta);X[3*i+2]=rnd()*0.2;}
      else{X[3*i]=rnd()*n0*0.8;X[3*i+1]=rnd()*n0*0.8;X[3*i+2]=rnd()*n0*0.8;}
    }
    return X;
  }
  function energia(X,g){
    var E=0,m,d,dx,dy,dz,r,f;
    if(g)g.fill(0);
    for(m=0;m<D.length;m++){d=D[m];var a=3*d[0],b=3*d[1];dx=X[a]-X[b];dy=X[a+1]-X[b+1];dz=X[a+2]-X[b+2];r=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;
      var e=r-d[2],k=d[3]*(d[3]===1?20:8);E+=k*e*e;if(g){f=2*k*e/r;g[a]+=f*dx;g[a+1]+=f*dy;g[a+2]+=f*dz;g[b]-=f*dx;g[b+1]-=f*dy;g[b+2]-=f*dz;}}
    for(m=0;m<REP.length;m++){d=REP[m];var a2=3*d[0],b2=3*d[1];dx=X[a2]-X[b2];dy=X[a2+1]-X[b2+1];dz=X[a2+2]-X[b2+2];r=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;
      if(r<d[2]){var e2=d[2]-r;E+=2*e2*e2;if(g){f=-4*e2/r;g[a2]+=f*dx;g[a2+1]+=f*dy;g[a2+2]+=f*dz;g[b2]-=f*dx;g[b2+1]-=f*dy;g[b2+2]-=f*dz;}}}
    for(m=0;m<PL.length;m++){var t=PL[m],P0=t[0],P1=t[1],P2=t[2],P3=t[3],u1,u2,u3;
      if(t[4]===0){ // vectores desde el centro P0
        u1=[X[3*P1]-X[3*P0],X[3*P1+1]-X[3*P0+1],X[3*P1+2]-X[3*P0+2]];u2=[X[3*P2]-X[3*P0],X[3*P2+1]-X[3*P0+1],X[3*P2+2]-X[3*P0+2]];u3=[X[3*P3]-X[3*P0],X[3*P3+1]-X[3*P0+1],X[3*P3+2]-X[3*P0+2]];
        var V=u1[0]*(u2[1]*u3[2]-u2[2]*u3[1])+u1[1]*(u2[2]*u3[0]-u2[0]*u3[2])+u1[2]*(u2[0]*u3[1]-u2[1]*u3[0]);E+=6*V*V;
        if(g){var c1=[u2[1]*u3[2]-u2[2]*u3[1],u2[2]*u3[0]-u2[0]*u3[2],u2[0]*u3[1]-u2[1]*u3[0]],c2=[u3[1]*u1[2]-u3[2]*u1[1],u3[2]*u1[0]-u3[0]*u1[2],u3[0]*u1[1]-u3[1]*u1[0]],c3=[u1[1]*u2[2]-u1[2]*u2[1],u1[2]*u2[0]-u1[0]*u2[2],u1[0]*u2[1]-u1[1]*u2[0]];
          for(var q2=0;q2<3;q2++){g[3*P1+q2]+=12*V*c1[q2];g[3*P2+q2]+=12*V*c2[q2];g[3*P3+q2]+=12*V*c3[q2];g[3*P0+q2]-=12*V*(c1[q2]+c2[q2]+c3[q2]);}}
      }else{ // a–u=w–c coplanares: volumen de (u-a, w-u, c-w)
        u1=[X[3*P1]-X[3*P0],X[3*P1+1]-X[3*P0+1],X[3*P1+2]-X[3*P0+2]];u2=[X[3*P2]-X[3*P1],X[3*P2+1]-X[3*P1+1],X[3*P2+2]-X[3*P1+2]];u3=[X[3*P3]-X[3*P2],X[3*P3+1]-X[3*P2+1],X[3*P3+2]-X[3*P2+2]];
        var V2=u1[0]*(u2[1]*u3[2]-u2[2]*u3[1])+u1[1]*(u2[2]*u3[0]-u2[0]*u3[2])+u1[2]*(u2[0]*u3[1]-u2[1]*u3[0]);E+=4*V2*V2;
        if(g){var d1=[u2[1]*u3[2]-u2[2]*u3[1],u2[2]*u3[0]-u2[0]*u3[2],u2[0]*u3[1]-u2[1]*u3[0]],d2=[u3[1]*u1[2]-u3[2]*u1[1],u3[2]*u1[0]-u3[0]*u1[2],u3[0]*u1[1]-u3[1]*u1[0]],d3=[u1[1]*u2[2]-u1[2]*u2[1],u1[2]*u2[0]-u1[0]*u2[2],u1[0]*u2[1]-u1[1]*u2[0]];
          for(var q3=0;q3<3;q3++){g[3*P0+q3]-=8*V2*d1[q3];g[3*P1+q3]+=8*V2*(d1[q3]-d2[q3]);g[3*P2+q3]+=8*V2*(d2[q3]-d3[q3]);g[3*P3+q3]+=8*V2*d3[q3];}}
      }}
    return E;
  }
  function relajar(X,plano){
    var g=new Float64Array(3*N),Xn=new Float64Array(3*N),E=energia(X,g),paso=0.02,it,l;
    for(it=0;it<900;it++){
      if(plano)for(l=2;l<g.length;l+=3)g[l]=0;
      var gn=0;for(l=0;l<g.length;l++)gn+=g[l]*g[l];if(gn<1e-8)break;
      var ok=false;
      for(var t=0;t<14;t++){
        for(l=0;l<X.length;l++)Xn[l]=X[l]-paso*g[l];
        var En=energia(Xn,null);
        if(En<E){ok=true;break;}paso*=0.5;
      }
      if(!ok)break;
      X.set(Xn);E=energia(X,g);paso*=1.3;if(paso>0.08)paso=0.08;
    }
    return E;
  }
  var mejor=null,mE=1e99;
  var intentos=tieneXY?4:10;
  for(var s=0;s<intentos;s++){var X=inicio(12345+s*7919),E;
    if(!tieneXY&&!anillo){for(i=0;i<N;i++)X[3*i+2]=0;relajar(X,true);var sj=s*31+5;for(i=0;i<N;i++){sj=(sj*1664525+1013904223)%4294967296;X[3*i+2]+=(sj/4294967296-.5)*0.6;}}
    if(PL.length){var PLg=PL;PL=[];relajar(X,false);PL=PLg;}   // primero sin planaridad y luego con ella: así no se atasca
    E=relajar(X,false);if(E<mE){mE=E;mejor=X;}if(mE<0.02)break;}
  // pasar a salida
  var out=[];for(i=0;i<N;i++)out.push([A[i].el,Math.round(mejor[3*i]*100)/100,Math.round(mejor[3*i+1]*100)/100,Math.round(mejor[3*i+2]*100)/100]);
  var cnt={};A.forEach(function(a){cnt[a.el]=(cnt[a.el]||0)+1;});
  var f='';['C','H'].concat(Object.keys(cnt).filter(function(e){return e!=='C'&&e!=='H';}).sort()).forEach(function(e){if(cnt[e])f+=e+(cnt[e]>1?cnt[e]:'');});
  return {ok:true,energia:mE,mol:{A:out,B:B.map(function(b){return [b[0],b[1],b[2]];}),f:f,formula:cnt}};
}
function seguro(G){try{return desdeGrafo(G);}catch(e){return {ok:false,error:'elemento'};}}
var api={desdeGrafo:seguro};
if(typeof module!=='undefined')module.exports=api;else window.Mol3DEmbed=api;
})();
