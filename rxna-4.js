/* ═══ ChromaNom — animaciones de reacciones, lote 4 (ácidos carboxílicos y derivados). Formato: ver rxn-anim.js ═══ */
window.RXNANIM=window.RXNANIM||{};
Object.assign(window.RXNANIM,{
'ac-0':{
 tit:'Vinagre y soda cáustica: ¿qué hidrógeno se va?',tipo:'Ácido-base',
 pre:{q:'El ácido etanoico (CH₃COOH) reacciona con NaOH. ¿Cuál de sus hidrógenos se va?',
  o:[['El que está unido al O.','Ese H es el ácido: el grupo −COOH lo cede con facilidad a una base como el OH⁻.'],
     ['Uno de los tres del CH₃.','Los H unidos a ese carbono no son ácidos frente al NaOH: se quedan en su sitio.'],
     ['Los cuatro que tiene.','El NaOH solo quita el H ácido. Los tres del CH₃ se quedan.']]},
 at:{m:'H₃C',c:'C',o1:'O',o2:'O',h:'H',na:'Na',oh:'O',hb:'H'},
 p:{m:[70,125],c:[125,125],o1:[125,75],o2:[180,125],h:[225,125],na:[322,160],oh:[365,125],hb:[410,125]},
 b:{'m-c':1,'c-o1':2,'c-o2':1,'o2-h':1,'oh-hb':1},q:{na:'+',oh:'−'},
 c:[
  {n:'Reactivos',d:'Ácido etanoico, el del vinagre, e hidróxido de sodio (NaOH), una base fuerte. Mira el hidrógeno unido al oxígeno: es el H ácido.',
   act:['h'],nom:[[140,182,'ácido :g|et:c|an:i|oico:g'],[365,190,'hidróxido de sodio']]},
  {n:'El H cambia de sitio',d:'Se rompe el enlace O−H del ácido. Ese H se une al OH⁻ de la base y se forma agua. El resto de la molécula no cambia.',
   p:{h:[340,92],na:[245,125],oh:[380,116],hb:[420,92]},b:{'o2-h':0,'h-oh':1},q:{o2:'−',oh:''},re:{h:'sale'},
   et:[[380,162,'Sale H⁺ del ácido','t'],[380,184,'El OH⁻ lo recibe']]},
  {n:'Productos',d:'Quedan etanoato de sodio, que es una sal, y agua. Es la neutralización: un ácido y una base dan sal y agua.',
   nom:[[140,182,'et:c|an:i|oato de sodio:g'],[380,150,'agua']],ec:'CH₃−COOH + NaOH → CH₃−COONa + H₂O'}
 ]},
'ac-1':{
 tit:'De etanol a ácido etanoico: se oxida dos veces',tipo:'Oxidación',
 pre:{q:'Al oxidar etanol (CH₃−CH₂−OH) hasta ácido etanoico, ¿qué le pasa al carbono del −OH?',
  o:[['Pierde H y gana enlaces con O.','Eso es oxidarse en química orgánica: menos enlaces C−H y más enlaces C−O.'],
     ['Gana H y pierde enlaces con O.','Eso es lo contrario: una reducción.'],
     ['Se separa del otro carbono.','La cadena sigue con dos carbonos: el enlace C−C no se rompe.']]},
 at:{m:'H₃C',c:'C',o1:'O',ho:'H',ha:'H',hb:'H',x1:'[O]',x2:'[O]'},
 p:{m:[90,130],c:[150,130],o1:[150,80],ho:[195,80],ha:[150,180],hb:[200,130],x1:[322,75],x2:[232,188]},
 b:{'m-c':1,'c-o1':1,'o1-ho':1,'c-ha':1,'c-hb':1},
 c:[
  {n:'Reactivos',d:'Etanol y trióxido de cromo (CrO₃) en ácido, el oxidante. Cada [O] es un oxígeno que aporta el medio oxidante. Mira el carbono del −OH: tiene dos H.',
   act:['c'],nom:[[118,214,'et:c|an:i|ol:g']],cond:['cat','CrO₃ y H⁺',405,100],et:[[405,157,'Naranja']]},
  {n:'Primera oxidación',d:'Salen dos H: el del −OH y uno del carbono. Con un [O] forman agua, y el enlace C−O pasa a doble. Ya no es un alcohol: es etanal, un aldehído.',
   t:{x1:'O'},p:{ho:[288,44],ha:[288,106]},b:{'o1-ho':0,'c-ha':0,'c-o1':2,'ho-x1':1,'ha-x1':1},re:{ho:'sale',ha:'sale'},
   nom:[[118,214,'et:c|an:i|al:g']],et:[[310,134,'Sale agua','t']],cond:['cat','CrO₃ y H⁺',405,100]},
  {n:'Segunda oxidación',d:'Entra otro oxígeno entre el carbono y el H que le quedaba: se forma el grupo −COOH. El CrO₃ en ácido no se detiene en el aldehído; el CCP (clorocromato de piridinio), sí.',
   t:{x2:'O'},p:{x2:[205,130],hb:[250,130]},b:{'c-hb':0,'c-x2':1,'x2-hb':1},re:{x2:'entra'},
   nom:[[128,214,'ácido :g|et:c|an:i|oico:g']],et:[[285,165,'Entra O','t']],cond:['cat','CrO₃ y H⁺',405,100]},
  {n:'Producto',d:'Se forma ácido etanoico. El cromo pasa de Cr(VI), naranja, a Cr(III), verde: así funcionaban los primeros alcoholímetros. En la ecuación, [O] resume el oxidante.',
   nom:[[128,205,'ácido :g|et:c|an:i|oico:g']],et:[[382,125,'El cromo cambia:','t'],[382,148,'naranja → verde']],ec:'CH₃−CH₂−OH + 2 [O] → CH₃−COOH + H₂O'}
 ]},
'dv-0':{
 tit:'Saponificación: el éster se parte en dos',tipo:'Hidrólisis',
 pre:{q:'El etanoato de etilo se calienta con NaOH y agua. ¿En qué se parte?',
  o:[['En una sal y un alcohol.','El lado del C=O queda como sal de sodio, y el lado del etilo, como etanol.'],
     ['En un ácido y un alcohol.','Eso pasa en medio ácido. Con NaOH, el ácido queda como su sal.'],
     ['En dos alcoholes iguales.','Eso lo hace el LiAlH₄, que reduce el C=O. El NaOH no lo reduce.']]},
 at:{m:'H₃C',c:'C',o1:'O',o2:'O',e1:'CH₂',e2:'CH₃',na:'Na',oh:'O',h:'H'},
 p:{m:[60,125],c:[112,125],o1:[112,75],o2:[162,125],e1:[212,125],e2:[275,125],na:[330,64],oh:[375,100],h:[420,100]},
 b:{'m-c':1,'c-o1':2,'c-o2':1,'o2-e1':1,'e1-e2':1,'oh-h':1},q:{na:'+',oh:'−'},
 c:[
  {n:'Reactivos',d:'Etanoato de etilo, un éster, e hidróxido de sodio (NaOH) en agua caliente. Mira el enlace sencillo entre el carbono del C=O y el oxígeno.',
   act:['c','o2'],nom:[[165,176,'et:c|an:i|oato:g| de etilo:r'],[393,140,'hidróxido de sodio']],cond:['calor','Calor',55,190]},
  {n:'Se parte el éster',d:'Se rompe ese enlace C−O. El oxígeno del OH⁻ se une al carbono del C=O, y su H pasa al oxígeno del lado del etilo.',
   p:{o2:[300,165],e1:[350,165],e2:[413,165],oh:[165,125],h:[300,120],na:[214,97]},b:{'c-o2':0,'oh-h':0,'c-oh':1,'o2-h':1},re:{oh:'entra',o2:'sale',h:'sale'},
   cond:['calor','Calor',55,190],et:[[170,190,'Se rompe C−O','t'],[170,212,'El C=O se conserva']]},
  {n:'Productos',d:'Quedan etanoato de sodio, una sal, y etanol. Con las grasas, que también son ésteres, la misma reacción da jabón y glicerol: por eso se llama saponificación.',
   nom:[[135,182,'et:c|an:i|oato de sodio:g'],[355,205,'et:c|an:i|ol:g']],ec:'CH₃−COO−CH₂−CH₃ + NaOH → CH₃−COONa + CH₃−CH₂−OH'}
 ]},
'dv-1':{
 tit:'Cloruro de etanoílo y agua: ¿qué sale?',tipo:'Sustitución',
 pre:{q:'El cloruro de etanoílo (CH₃COCl) toca el agua. ¿Qué sale de la molécula?',
  o:[['Sale el cloro.','El C−Cl es el enlace que se rompe. En su lugar entra el −OH del agua y se forma HCl.'],
     ['Sale el oxígeno.','El C=O se conserva: sigue ahí al final.'],
     ['No sale nada.','Sería una adición, pero aquí el cloro deja la molécula.']]},
 at:{m:'H₃C',c:'C',o1:'O',cl:'Cl',o2:'O',h1:'H',h2:'H'},
 p:{m:[85,130],c:[140,130],o1:[140,80],cl:[195,130],o2:[350,78],h1:[317,108],h2:[383,108]},
 b:{'m-c':1,'c-o1':2,'c-cl':1,'o2-h1':1,'o2-h2':1},
 c:[
  {n:'Reactivos',d:'Cloruro de etanoílo y agua. Mira el enlace C−Cl: es muy reactivo. No hace falta catalizador ni calor: reacciona de inmediato.',
   act:['cl'],nom:[[140,185,'cloruro de :g|et:c|an:i|oílo:g'],[350,140,'agua']]},
  {n:'Entra OH, sale Cl',d:'Se rompen el enlace C−Cl y un enlace O−H del agua. El −OH ocupa el lugar del cloro, y el Cl se une al H que quedó libre.',
   p:{cl:[350,160],o2:[195,130],h1:[240,130],h2:[400,160]},b:{'c-cl':0,'o2-h2':0,'c-o2':1,'h2-cl':1},re:{o2:'entra',h1:'entra',cl:'sale'},
   et:[[370,95,'Entra −OH','t'],[370,117,'Sale −Cl']]},
  {n:'Productos',d:'Se forman ácido etanoico y cloruro de hidrógeno. El −OH reemplazó al cloro: es una sustitución. Se nota porque el HCl sale como humo blanco e irritante.',
   nom:[[155,185,'ácido :g|et:c|an:i|oico:g'],[375,192,'cloruro de hidrógeno']],et:[[375,120,'Se ve humo blanco','t']],ec:'CH₃−COCl + H₂O → CH₃−COOH + HCl'}
 ]},
'dv-2':{
 tit:'Hidrólisis de la etanamida: el enlace más resistente',tipo:'Hidrólisis',
 pre:{q:'La etanamida (CH₃CONH₂) se hierve con agua y ácido. ¿Qué enlace se rompe?',
  o:[['El C−N.','El carbono se queda con un −OH del agua y el nitrógeno sale como NH₄⁺.'],
     ['El C=O.','El doble enlace C=O está al principio y al final: se conserva.'],
     ['El C−C.','La cadena sigue con dos carbonos: el producto es ácido etanoico.']]},
 at:{m:'H₃C',c:'C',o1:'O',n:'N',h1:'H',h2:'H',o2:'O',h3:'H',h4:'H',hp:'H'},
 p:{m:[70,120],c:[122,120],o1:[122,72],n:[177,120],h1:[222,120],h2:[177,165],o2:[320,65],h3:[287,95],h4:[353,95],hp:[425,105]},
 b:{'m-c':1,'c-o1':2,'c-n':1,'n-h1':1,'n-h2':1,'o2-h3':1,'o2-h4':1},q:{hp:'+'},
 c:[
  {n:'Reactivos',d:'Etanamida, agua y el H⁺ de un ácido fuerte, como el HCl. Hay que hervir varias horas: la amida es el derivado que menos reacciona. Mira el enlace C−N.',
   act:['c','n'],nom:[[140,200,'et:c|an:i|amida:g'],[320,130,'agua'],[425,140,'del ácido']]},
  {n:'Se rompe C−N',d:'Se rompen el enlace C−N y un enlace O−H del agua. El −OH del agua se une al carbono, donde estaba el nitrógeno. El C=O se conserva.',
   p:{o2:[177,120],h3:[222,120],n:[350,152],h1:[350,197],h2:[305,152],h4:[350,107],hp:[395,152]},b:{'c-n':0,'o2-h4':0,'c-o2':1,'n-h4':1,'n-hp':1},q:{hp:'',n:'+'},re:{o2:'entra',h3:'entra',n:'sale'},
   cond:['calor','Calor',40,192],et:[[140,185,'Entra −OH','t'],[140,207,'Sale el N con sus H']]},
  {n:'Productos',d:'Se forman ácido etanoico e ion amonio: el nitrógeno sale con cuatro H. Las proteínas también son amidas; en el estómago, el HCl ayuda y la enzima pepsina rompe esos enlaces C−N.',
   nom:[[140,185,'ácido :g|et:c|an:i|oico:g'],[350,221,'ion amonio']],ec:'CH₃−CONH₂ + H₂O + H⁺ → CH₃−COOH + NH₄⁺'}
 ]}
});
