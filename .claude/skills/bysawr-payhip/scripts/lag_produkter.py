"""Mal: lager products.json for en runde med nye produkter.
Fyll inn P, kjør i produktmappen: python3 lag_produkter.py
Hvert produkt: (produktfil, forhåndsbilde, navn, pris, kolleksjons-ID-er, setning om hva som skjer, bruks-setning)"""
import json, re

P = [
    ("Buttons/YouTube Subscribe.mov", "GIF previews/YouTube Subscribe.gif",
     "YouTube Subscribe Button Animation", 3.99, ["xABmNy4oG1", "QyBb8QlbWD"],
     "The button gets clicked and flips from Subscribe to Subscribed, just like on YouTube.",
     "Nothing to edit: no text, numbers or images to add. Just drag it onto your timeline above your footage."),
]

def slug(name):
    s = name.lower().replace('&', 'and').replace('+', ' ')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def kort(name):
    return name.replace(' Animation', '').replace(' Button', '')

out = []
for fil, gif, name, price, cols, line, bruk in P:
    desc = ("<p><strong>Description</strong></p>"
            f"<p>A clean, animated {kort(name)} button for your videos and streams. {line}</p>"
            f"<p>{bruk}</p>")
    seo = (f"Animated {name} with a transparent background. Drag and drop into "
           "Premiere Pro, DaVinci Resolve or OBS. No editing needed.")[:160]
    ext = fil.rsplit('.', 1)[-1]
    out.append(dict(file=fil, gif=gif, dl=f"{name} (bySawR).{ext}", name=name,
                    slug=slug(name), price=price, cols=cols, desc=desc, seo=seo, key=None))

json.dump(out, open('products.json', 'w'), indent=1, ensure_ascii=False)
for o in out:
    print(o['slug'], '|', o['price'], '|', len(o['seo']), 'tegn SEO')
