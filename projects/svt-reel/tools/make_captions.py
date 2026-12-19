# يولّد comp/assets/captions.js من لائحة الجمل (البداية، النهاية، السطر 1، السطر 2). * = المصطلح الملون.
import json, os
C = [
 (0.62, 1.62, "السلام عليكم", "*شباب"),
 (2.78, 5.65, "واش عمركم سولتو راسكم", "*الماكلة اللي كناكلو"),
 (5.75, 7.65, "واش نيشان كتمشي", "*للدم؟"),
 (7.70, 10.05, "ولكن شي حاجة", "*فالكواليس كتوقع"),
 (11.40, 14.55, "مرحبا بكم فالدرس", "*la_digestion"),
 (15.37, 17.85, "on commence par *la_bouche", "au niveau de la bouche"),
 (17.90, 21.30, "كتوقع ليها", "une *digestion_mécanique"),
 (21.35, 22.85, "*grâce_aux_dents", ""),
 (22.90, 24.75, "et le mélange par", "*la_langue"),
 (24.80, 29.15, "وهنا les aliments كيتحولو لـ", "*le_bol_alimentaire"),
 (29.20, 30.95, "هاد le bol", "*كيدوز"),
 (31.00, 32.95, "من", "*l'œsophage"),
 (33.00, 35.30, "grâce à des", "*mouvements_péristaltiques"),
 (35.35, 38.70, "باش يوصل le bol", "لـ *l'estomac"),
 (38.75, 41.60, "وهنا", "كتبدا *الخدمة"),
 (41.70, 45.00, "l'estomac كيدير عملية", "كتسمى *le_brassage"),
 (45.10, 46.80, "grâce au", "*suc_gastrique"),
 (46.85, 50.10, "وكيتحول لـ", "*le_chyme_stomacal"),
 (50.15, 51.25, "ou bien *le_chyme", ""),
 (51.30, 55.20, "كيكمل طريقو", "لـ *l'intestin_grêle"),
 (55.25, 59.20, "باش يوقعو *les_contractions", "de l'intestin grêle"),
 (59.25, 61.85, "c'est ce qu'on appelle", "*le_péristaltisme"),
 (61.90, 64.60, "ou bien des", "*mouvements_péristaltiques"),
 (64.65, 68.60, "وغيتحول لـ", "*le_chyle_intestinal"),
 (69.10, 71.30, "هاد", "*le_chyle_intestinal"),
 (71.35, 73.75, "غيعود يتحول", "لـ *des_nutriments"),
 (74.60, 77.20, "واش هاد", "*les_nutriments"),
 (77.25, 80.20, "كيبقاو فـ", "*l'intestin_grêle"),
 (80.25, 82.80, "*ولا_لا؟", ""),
 (84.70, 87.00, "غنشوفوه *فالجاية", "إن شاء الله"),
 (87.05, 89.60, "*le_devenir", "des nutriments"),
]
out = []
for s, e, a, b in C:
    toks = [(k, w.replace("_", " ")) for k, l in (("1", a), ("2", b)) for w in l.split()]
    n = sum(len(w) for _, w in toks); span = (e - 0.15) - s; t = s; d = {}
    for k, w in toks:
        d.setdefault("l" + k, []).append(w); d.setdefault("t" + k, []).append(round(t, 2))
        t += span * len(w) / n
    d["out"] = e; out.append(d)
p = os.path.join(os.path.dirname(__file__), "../comp/assets/captions.js")
with open(p, "w", encoding="utf-8") as f:
    f.write("// SVT — الهضم. ترجمة نصية (دارجة + مصطلحات فرنسية كيف قالتهم الأستاذة). * = المصطلح الملون.\nwindow.CAPTIONS = [\n")
    f.write(",\n".join(" " + json.dumps(d, ensure_ascii=False) for d in out) + "\n];\n")
print(len(out), "جملة")
