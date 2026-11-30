#!/usr/bin/env python3
"""Genera mol3d-datos.js: coordenadas 3D (RDKit, ETKDG + MMFF) de moléculas orgánicas.
Uso: python3 herramientas/generar-mol3d.py > mol3d-datos.js
Requiere: pip install rdkit"""
import json, sys
from rdkit import Chem
from rdkit.Chem import AllChem

# (clave, nombre, SMILES, familia)
MOLS = [
 ("metano","Metano","C","Alcanos"),("etano","Etano","CC","Alcanos"),("propano","Propano","CCC","Alcanos"),
 ("butano","Butano","CCCC","Alcanos"),("isobutano","2-metilpropano (isobutano)","CC(C)C","Alcanos"),
 ("pentano","Pentano","CCCCC","Alcanos"),("neopentano","2,2-dimetilpropano (neopentano)","CC(C)(C)C","Alcanos"),
 ("hexano","Hexano","CCCCCC","Alcanos"),("ciclopropano","Ciclopropano","C1CC1","Cicloalcanos"),
 ("ciclobutano","Ciclobutano","C1CCC1","Cicloalcanos"),("ciclopentano","Ciclopentano","C1CCCC1","Cicloalcanos"),
 ("ciclohexano","Ciclohexano (silla)","C1CCCCC1","Cicloalcanos"),
 ("eteno","Eteno (etileno)","C=C","Alquenos"),("propeno","Propeno","C=CC","Alquenos"),
 ("but1eno","But-1-eno","C=CCC","Alquenos"),("cis2buteno","cis-but-2-eno","C/C=C\\C","Alquenos"),
 ("trans2buteno","trans-but-2-eno","C/C=C/C","Alquenos"),("13butadieno","Buta-1,3-dieno","C=CC=C","Alquenos"),
 ("etino","Etino (acetileno)","C#C","Alquinos"),("propino","Propino","C#CC","Alquinos"),("but1ino","But-1-ino","C#CCC","Alquinos"),
 ("benceno","Benceno","c1ccccc1","Aromáticos"),("tolueno","Tolueno","Cc1ccccc1","Aromáticos"),
 ("fenol","Fenol","Oc1ccccc1","Aromáticos"),("anilina","Anilina","Nc1ccccc1","Aromáticos"),
 ("naftaleno","Naftaleno","c1ccc2ccccc2c1","Aromáticos"),
 ("metanol","Metanol","CO","Alcoholes"),("etanol","Etanol","CCO","Alcoholes"),
 ("propan2ol","Propan-2-ol (isopropanol)","CC(C)O","Alcoholes"),("glicerol","Propano-1,2,3-triol (glicerol)","OCC(O)CO","Alcoholes"),
 ("etanal","Etanal (acetaldehído)","CC=O","Aldehídos"),("metanal","Metanal (formaldehído)","C=O","Aldehídos"),
 ("propanona","Propanona (acetona)","CC(C)=O","Cetonas"),("butanona","Butanona","CCC(C)=O","Cetonas"),
 ("acetico","Ácido etanoico (acético)","CC(=O)O","Ácidos carboxílicos"),("formico","Ácido metanoico (fórmico)","C(=O)O","Ácidos carboxílicos"),
 ("benzoico","Ácido benzoico","OC(=O)c1ccccc1","Ácidos carboxílicos"),
 ("etanoatoetilo","Etanoato de etilo","CCOC(C)=O","Ésteres"),("metanoatometilo","Metanoato de metilo","COC=O","Ésteres"),
 ("dimetileter","Metoximetano (dimetil éter)","COC","Éteres"),("dietileter","Etoxietano (dietil éter)","CCOCC","Éteres"),
 ("metilamina","Metanamina (metilamina)","CN","Aminas"),("dimetilamina","N-metilmetanamina","CNC","Aminas"),
 ("trimetilamina","N,N-dimetilmetanamina","CN(C)C","Aminas"),("acetamida","Etanamida (acetamida)","CC(N)=O","Amidas"),
 ("clorometano","Clorometano","CCl","Haluros"),("cloroformo","Triclorometano (cloroformo)","ClC(Cl)Cl","Haluros"),
 ("bromoetano","Bromoetano","CCBr","Haluros"),
 ("glicina","Glicina","NCC(=O)O","Biomoléculas"),("alanina","Alanina","CC(N)C(=O)O","Biomoléculas"),
 ("glucosa","β-D-glucopiranosa (glucosa)","OC[C@H]1O[C@@H](O)[C@H](O)[C@@H](O)[C@@H]1O","Biomoléculas"),
 ("urea","Urea","NC(N)=O","Biomoléculas"),("acido_lactico","Ácido láctico (2-hidroxipropanoico)","C[C@H](O)C(=O)O","Biomoléculas"),
 ("R_lactico","(R)-2-butanol","CC[C@@H](C)O","Isomería"),("S_lactico","(S)-2-butanol","CC[C@H](C)O","Isomería"),
]

def construir(smi):
    m = Chem.AddHs(Chem.MolFromSmiles(smi))
    if AllChem.EmbedMolecule(m, randomSeed=42) != 0:
        AllChem.EmbedMolecule(m, randomSeed=7, useRandomCoords=True)
    AllChem.MMFFOptimizeMolecule(m, maxIters=2000)
    c = m.GetConformer()
    A = []
    for a in m.GetAtoms():
        p = c.GetAtomPosition(a.GetIdx())
        A.append([a.GetSymbol(), round(p.x,2), round(p.y,2), round(p.z,2)])
    B = []
    for b in m.GetBonds():
        o = {Chem.BondType.SINGLE:1, Chem.BondType.DOUBLE:2, Chem.BondType.TRIPLE:3, Chem.BondType.AROMATIC:1.5}[b.GetBondType()]
        B.append([b.GetBeginAtomIdx(), b.GetEndAtomIdx(), o])
    return A, B

out = []
for k, n, smi, fam in MOLS:
    A, B = construir(smi)
    f = Chem.rdMolDescriptors.CalcMolFormula(Chem.MolFromSmiles(smi))
    out.append({"k":k,"n":n,"f":f,"fam":fam,"A":A,"B":B})
print("/* GENERADO por herramientas/generar-mol3d.py (RDKit): no editar a mano.\n   Geometría 3D de moléculas orgánicas optimizada con MMFF. [símbolo,x,y,z] en Å; enlaces [a,b,orden]. */")
print("window.MOL3D_DATOS=" + json.dumps(out, ensure_ascii=False, separators=(',',':')) + ";")
