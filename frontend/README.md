# جولدكم — جناح المعرض

الواجهة في `frontend`، والبيانات المشتركة (النتائج، الأسعار، لوحة التحكم) في Laravel.

```bash
php artisan migrate --seed
php artisan serve --port=8010
```

إذا كان المنفذ 8000 مشغولاً بتطبيق آخر، أبقِ الواجهة موجهة إلى نفس المنفذ في `frontend/vite.config.ts`.

في طرفية أخرى:

```bash
cd frontend
npm install
npm run dev
```

افتح العنوان الذي يطبعه Vite. لوحة التحكم: `/admin/login`.

المسؤول الافتراضي بعد `db:seed`: البريد في `GOLDCOM_ADMIN_EMAIL` وكلمة المرور في `GOLDCOM_ADMIN_PASSWORD`. إذا كانت كلمة المرور تحتوي على `#` ضعها بين علامتي تنصيص في `.env`، ثم غيّرها من الإعدادات.
