# Extrait de la police de l'app les caractères du widget Calories, au format lu par Android :
# les chiffres et les titres Push, Pull, Legs en gras, et le mot « calories » (6 langues) un peu moins gras
import pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
R=pathlib.Path(__file__).resolve().parent
(R/'res/font').mkdir(exist_ok=True)
for nom,gras,texte in (('chiffres',720,'0123456789 .,?\u00a0PushPullLegs'),('mot',600,'calories calorías Kalorien calorie calorias')):
  f=TTFont(R.parent/'app/archivo.woff2');f.flavor=None
  f=instancer.instantiateVariableFont(f,{'wght':gras,'wdth':104})
  o=subset.Options();o.layout_features=['kern'];s=subset.Subsetter(o);s.populate(text=texte);s.subset(f)
  f.save(R/f'res/font/{nom}.ttf');print(nom,''.join(sorted(map(chr,f.getBestCmap()))))
