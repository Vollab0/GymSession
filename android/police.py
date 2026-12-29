# Extrait de la police de l'app les chiffres et le mot « calories » (6 langues) en gras, au format lu par Android (widget Calories)
import pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset
R=pathlib.Path(__file__).resolve().parent
f=TTFont(R.parent/'app/archivo.woff2');f.flavor=None
print({a.axisTag:(a.minValue,a.maxValue) for a in f['fvar'].axes})
f=instancer.instantiateVariableFont(f,{'wght':690,'wdth':116})
o=subset.Options();o.layout_features=['kern','tnum'];s=subset.Subsetter(o);s.populate(text='0123456789 .,?\u00a0'+'calories calorías Kalorien calorie calorias');s.subset(f)
(R/'res/font').mkdir(exist_ok=True);f.save(R/'res/font/chiffres.ttf');print(sorted(map(chr,f.getBestCmap())))
