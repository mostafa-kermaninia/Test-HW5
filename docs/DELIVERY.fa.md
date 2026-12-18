# راهنمای اجرای تمرین ۵ و تحویل

این ترتیب رو می‌تونی برای تمرین قبل از جلسه و برای ارائهٔ زنده استفاده کنی. گزارش PDF توضیح و عکس هر مرحله رو داره. [خروجی متنی اجرای آزمایشی](DEMO_RESULTS.txt) رو هم قبل از جلسه دانلود کن تا آفلاین باز بشه.

## ۱. نسخهٔ نهایی رو آماده کن

PowerShell رو باز کن و برو به ریشهٔ مخزن، همون جایی که `package.json` و `mvnw.cmd` هستن.

```powershell
cd D:\GitHub\Test-HW5
git status --short --branch
git pull --ff-only origin main
git rev-parse HEAD
java -version
node --version
npm.cmd --version
```

هش `git rev-parse HEAD` باید همون هش نسخهٔ نهایی GitHub باشه. برای اجرای پروژه JDK 21 و Node.js 22 یا جدیدتر لازم داری. این اجرا با Java 21.0.6 و Node 24.13.1 انجام شد. اگر تغییر شخصی در مخزن داری، برای تمرین یک کپی تازه بگیر تا وضعیت فایل‌هات دست‌نخورده بمونه.

```powershell
git clone --branch main https://github.com/mostafa-kermaninia/Test-HW5.git Test-HW5-demo
cd Test-HW5-demo
```

در PowerShell از `npm.cmd` استفاده شده تا اسکریپت‌های npm از طریق ورودی ویندوز اجرا بشن. معادل دستور نصبِ صورت تمرین `npm.cmd install` است. برای نصب از روی فایل قفل روی یک کپی تمیز، `npm.cmd ci` رو بزن. برای استفادهٔ عادی یکی از این دو دستور کافیه. نصب اول به اینترنت نیاز داره.

در اجرای آزمایشی، نصب موفق بود و auditِ بسته‌های توسعه هم ۱۹ مورد کم‌خطر یا متوسط گزارش داد. بررسی جداگانه با `npm.cmd audit --omit=dev` صفر مورد گزارش کرد. متن هر دو خروجی در فایل نتایج هست.

## ۲. تست‌ها رو قبل از جلسه اجرا کن

```powershell
.\mvnw.cmd test
npm.cmd ci
npm.cmd test
npm.cmd run test:unit
npm.cmd run test:react
```

| دستور | خروجی‌ای که باید ببینی |
| --- | --- |
| `.\mvnw.cmd test` | ۴ تست و صفر شکست، خطا یا تست اجرا‌نشده، سپس `BUILD SUCCESS` |
| `npm.cmd test` | ۴ مجموعه، ۳۸ تست و ۱ Snapshot موفق |
| `npm.cmd run test:unit` | ۲ مجموعه و ۳۲ تست موفق |
| `npm.cmd run test:react` | ۲ مجموعه، ۶ تست و ۱ Snapshot موفق |

برای اجرای کامل بسته‌بندی جاوا می‌تونی `.\mvnw.cmd clean verify` رو هم اجرا کنی. در لینوکس و مک، `./mvnw test` و `./mvnw spring-boot:run` معادل دستورهای Maven هستن و برای npm از `npm` استفاده می‌کنی.

Snapshot داخل [این فایل](../js-tests/react/__snapshots__/LoginForm.snapshot.test.jsx.snap) است. در اجرای عادی همون Snapshot موجود بررسی می‌شه. برای دموی ساخت Snapshot، `npm.cmd run test:react -- -u` رو فقط در کپی تمرینی اجرا کن. توی تمرین ارائه، Snapshot رو در یک کپی جدا دوباره ساختیم، با فایل مخزن مقایسه کردیم و بعد بدون `-u` دوباره تست گرفتیم. خروجی ساخت `1 snapshot written` و خروجی اجرای بعدی `1 passed, 1 total` بود.

## ۳. سرور و تست مرورگر رو اجرا کن

ترمینال اول رو روی ریشهٔ پروژه باز بذار و این رو اجرا کن.

```powershell
.\mvnw.cmd spring-boot:run
```

وقتی `Tomcat started on port 8080` و `Started ScreenLogApplication` رو دیدی، ترمینال دوم رو هم روی ریشهٔ همون پروژه باز کن. این سه دستور رو اونجا بزن.

```powershell
curl.exe -fsS -w "\nHTTP %{http_code}\n" http://localhost:8080/api/internal/catalog-size
curl.exe -fsS -w "\nHTTP %{http_code}\n" http://localhost:8080/api/titles/arrival
npm.cmd run test:e2e
```

اولی باید عدد `14` و وضعیت `HTTP 200` بده. دومی JSON عنوان Arrival رو با `HTTP 200` برمی‌گردونه. اجرای Cypress باید `2 passing` بده. یکی بررسی شمارش کاتالوگه و یکی کل مسیر کاربر از ثبت‌نام تا باقی موندن `COMPLETED` بعد از رفرش.

برای نمایش تصویری خودِ تست، در همون ترمینال دوم بزن:

```powershell
npm.cmd run test:e2e:open
```

در Cypress روی **E2E Testing** بزن، Chrome رو انتخاب کن، **Start E2E Testing in Chrome** رو بزن و در فهرست Specs، `screenlog.cy.js` رو باز کن. صبر کن تا شمارندهٔ **Passed** به ۲ برسه. برای دموی دستی از `http://localhost:8080/register` شروع کن. حساب آزمایشی با ایمیل تازه و رمز حداقل هشت کاراکتری بساز، خارج شو، با همون حساب وارد شو، Arrival رو جست‌وجو کن، **Quick view** رو باز کن، عنوان رو به Watchlist اضافه کن و پس از انتخاب **Completed** روی **Save** بزن. صفحه رو رفرش کن و **Completed** رو دوباره نشون بده. در پایان ترمینال سرور رو با `Ctrl+C` ببند.

اگر Cypress پیام `bad option: --smoke-test` یا `--ping` داد و متغیر `ELECTRON_RUN_AS_NODE` در همان PowerShell تنظیم بود، این خط رو در همان ترمینال بزن و اجرای Cypress رو تکرار کن.

```powershell
Remove-Item Env:ELECTRON_RUN_AS_NODE -ErrorAction SilentlyContinue
```

اگر پورت 8080 درگیره، اول بررسی کن چه برنامه‌ای اونجاست. اگر اجرای قبلی خودِ ScreenLog رو باز گذاشتی، همان رو از ترمینال خودش ببند یا برای تمرین از همان نسخهٔ روشن استفاده کن. داده‌های حساب و فهرست با راه‌اندازی دوبارهٔ سرور پاک می‌شن، اما در رفرش صفحه روی سرور روشن می‌مونن.

## ۴. ترتیب پیشنهادی برای دفاع و شاهد آفلاین

1. **معماری.** اول `ArchitectureTest.java` و چهار قاعده رو باز کن. در گزارش، صفحهٔ ۲ خروجی شکست اولیه و موفقیت نهایی رو داره و صفحهٔ ۳ سه اصلاح دیگه رو نشون می‌ده. توضیح بده چرا سه نشانهٔ `CatalogController` یک وابستگی مستقیم بودن. اگر خواستی نسخهٔ شکست رو زنده نشون بدی، در یک مسیر تازه کار کن تا شاخهٔ نهایی پابرجا باشه:

   ```powershell
   git worktree add --detach ..\Test-HW5-before 05d1460
   Push-Location ..\Test-HW5-before
   .\mvnw.cmd test
   Pop-Location
   ```

   اینجا `4 failures` و `BUILD FAILURE` همون نتیجهٔ مورد انتظاره. برای نسخهٔ نهاییِ داخل مخزن اصلی `BUILD SUCCESS` رو نشون بده.
2. **Jest واحد.** `validation.test.js` رو روی مرز ۷ و ۸ و `title-api.test.js` رو روی Mockِ fetch، تعداد درخواست، ۴۰۴/۵۰۰ و شناسهٔ سفید نشون بده. صفحهٔ ۴ گزارش خروجی خطای قبلی شناسهٔ سفید رو داره. تست واحد با Mock کار می‌کنه و به سرور نیاز نداره.
3. **فرم و Snapshot.** در `LoginForm.test.jsx` تایپ و کلیک با `userEvent`، ارسال درست و عدم فراخوانی در فرم ناقص رو نشون بده. بعد Snapshot واقعی صفحهٔ ۵ رو باز کن و توضیح بده که چه تغییری در ساختار فرم باعث اختلاف خروجی می‌شه.
4. **Cypress.** یا تست رو زنده اجرا کن یا صفحات ۶ تا ۸ گزارش رو نشون بده. صفحهٔ ۶ ثبت‌نام و جست‌وجو، صفحهٔ ۷ پاسخ واقعی Quick View و صفحهٔ ۸ وضعیت Completed بعد از رفرش رو داره. بعد تفاوت `cy.intercept` در این تست و Mock در Jest رو توضیح بده.
5. **وقت کم یا مشکل اجرا.** [خروجی اجرای آزمایشی](DEMO_RESULTS.txt) برای متن ترمینال آماده‌ست. پیوست PDF هم مسیر اجرای تعاملی رو کنار نتیجهٔ اجرای headless گذاشته. برای مرور مفهوم‌ها از [راهنمای دفاع](ORAL_DEFENSE.fa.md) استفاده کن.

## ۵. تحویل در ایلرن

1. در [مخزن GitHub](https://github.com/mostafa-kermaninia/Test-HW5)، روی شاخهٔ `main` باز شدن `report.pdf`، فایل‌های تست و Snapshot رو چک کن.
2. از ریشهٔ مخزن `git rev-parse HEAD` رو بزن و هش کامل ۴۰ کاراکتری رو بردار. باید با هش بالای شاخهٔ `main` روی GitHub یکی باشه. صورت تمرین می‌خواد تاریخ آخرین کامیت پیش از موعد تحویل باشه.
3. یکی از دو عضو گروه، در فعالیت تمرین پنجم ایلرن **نشانی مخزن و هش کامل کامیت نهایی** رو ثبت کنه. بعد از ثبت، همان صفحه رو باز کن و نشانی، هش و وضعیت ثبت نهایی رو کنترل کن. اگر رسید یا تأیید ثبت نشون داده شد، می‌تونی برای خودت عکس بگیری.
4. تا پایان **۱۴۰۵/۱۰/۰۵** مخزن خصوصی بمونه. بعد از پایان اون تاریخ، در GitHub از **Settings → Danger Zone → Change visibility** گزینهٔ **Public** رو انتخاب کن و تأیید بزن. بعد از عمومی شدن، لینک مخزن رو یک بار در پنجرهٔ ناشناس باز کن تا دسترسی دستیارها رو چک کنی. [راهنمای رسمی GitHub](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility)
