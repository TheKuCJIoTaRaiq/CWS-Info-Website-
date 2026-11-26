"""
Сжимает картинки сайта и чинит их имена. Запускать из папки сайта:

    python tools/optimize_images.py

Что делает со всеми картинками в папке img/:
  • png / jpg / jpeg  →  webp (весит в разы меньше, выглядит так же);
  • уменьшает слишком большие: существа до 128 px, аватарки до 384 px, картинки участников до 800 px, фоны до 1920 px, остальное до 1200 px;
  • имена делает безопасными для сайта: маленькие латинские буквы, цифры и «-»
    (например «Sang Toare.png» → «sang-toare.webp»). На Netlify «A.png» и «a.png» — разные файлы,
    а пробелы в именах тоже могут подвести;
  • сам исправляет пути к картинкам в data.js;
  • старые файлы удаляет (если что, они остаются в истории git).

Нужна библиотека Pillow:  python -m pip install pillow
"""
import os
import re
import sys

try:
    from PIL import Image
except ImportError:
    sys.exit('Нужна библиотека Pillow. Установи её командой:  python -m pip install pillow')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, 'img')
DATA = os.path.join(ROOT, 'data.js')
CONVERT = ('.png', '.jpg', '.jpeg')


def max_size(rel):
    if 'background' in os.path.basename(rel).lower():
        return 1920  # фоны во весь экран не уменьшаем сильно
    if os.path.basename(rel).lower().startswith('avatar'):
        return 384   # аватарка на сайте не больше 132 px — с запасом на чёткие экраны
    if rel.startswith('img/creatures/'):
        return 128
    if rel.startswith('img/members/'):
        return 800
    return 1200


def safe_name(name):
    base, ext = os.path.splitext(name)
    base = base.lower().replace('_', '-').replace(' ', '-')
    base = re.sub(r'[^a-z0-9.-]', '', base)
    base = re.sub(r'-+', '-', base).strip('-.') or 'image'
    return base


def main():
    try:
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')  # чтобы русский текст не ломал консоль Windows
    except Exception:
        pass
    if not os.path.isdir(IMG):
        sys.exit('Не нашёл папку img/. Запускай скрипт из папки сайта.')
    data = open(DATA, encoding='utf-8').read()
    changes, saved = [], 0
    for folder, _, files in os.walk(IMG):
        for name in files:
            ext = os.path.splitext(name)[1].lower()
            if ext not in CONVERT + ('.webp',):
                continue
            path = os.path.join(folder, name)
            rel = os.path.relpath(path, ROOT).replace(os.sep, '/')
            limit = max_size(rel)
            img = Image.open(path)
            too_big = max(img.size) > limit
            new_name = safe_name(name) + '.webp'
            if ext == '.webp' and not too_big and new_name == name:
                continue  # уже всё хорошо
            new_path = os.path.join(folder, new_name)
            n = 2
            while os.path.exists(new_path) and os.path.normcase(new_path) != os.path.normcase(path):
                new_path = os.path.join(folder, safe_name(name) + '-' + str(n) + '.webp')
                n += 1
            before = os.path.getsize(path)
            img = img.convert('RGBA') if ('A' in img.getbands() or img.mode == 'P') else img.convert('RGB')
            if too_big:
                img.thumbnail((limit, limit), Image.LANCZOS)
            tmp = new_path + '.tmp'
            img.save(tmp, 'WEBP', quality=85, method=6)
            if os.path.normcase(new_path) == os.path.normcase(path) or os.path.exists(path):
                os.remove(path)
            os.replace(tmp, new_path)
            after = os.path.getsize(new_path)
            saved += before - after
            new_rel = os.path.relpath(new_path, ROOT).replace(os.sep, '/')
            if rel != new_rel:
                data = data.replace(rel, new_rel)
            changes.append((rel, new_rel, before, after))
    if changes:
        open(DATA, 'w', encoding='utf-8', newline='').write(data)
    for old, new, b, a in changes:
        print('%-45s → %-40s %4d КБ → %3d КБ' % (old, new, b // 1024, a // 1024))
    print('Готово: обработано файлов — %d, сэкономлено — %d КБ.' % (len(changes), saved // 1024) if changes
          else 'Всё уже в порядке, менять нечего.')


if __name__ == '__main__':
    main()
