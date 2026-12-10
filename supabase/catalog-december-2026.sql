-- AllTech diploma storefront. Stock is demonstration inventory (5 units per SKU).
-- Each source URL identifies the exact configuration and reference price.
begin;
do $import$
declare
    item jsonb;
    brand_key bigint;
    category_key bigint;
    product_key bigint;
begin
    for item in select value from jsonb_array_elements($catalog$
[
  {
    "name": "Dell Pro 15 Essential PV15250",
    "category": "laptopi",
    "url": "https://laptop.bg/laptops-dell-Pro_15_Essential_PV15250-PV15250_RPLU_005_P8L_UBU",
    "image": "https://laptop.bg/system/images/593571/large/PV15250_RPLU_005_P8L_UBU.png",
    "price": 599.0,
    "specs": [
      [
        "Процесор",
        "Intel Core i5-1334U (10-ядрен, 12-нишков, до 4.60GHz, 12MB Кеш)"
      ],
      [
        "Видео карта",
        "Intel UHD Graphics (споделена памет)"
      ],
      [
        "Оперативна памет",
        "16GB (2x 8192MB) - DDR5, 4400MHz"
      ],
      [
        "Памет",
        "512GB SSD NVMe"
      ],
      [
        "Екран",
        "15.6-инчов (39.62 см.) - 1920x1080 (Full HD), 120Hz IPS матов"
      ],
      [
        "Свързаност",
        "Wi-Fi 802.11ax, Bluetooth 5.0"
      ],
      [
        "Вид лаптоп",
        "Notebook"
      ],
      [
        "Подходящ за",
        "Бизнес и образование"
      ],
      [
        "Цвят",
        "Черен"
      ],
      [
        "Серия",
        "Pro 15 Essential PV15250"
      ],
      [
        "Оптично устройство",
        "Без оптично устройство"
      ],
      [
        "Usb type-c",
        "1x USB Type-C"
      ],
      [
        "Usb type-a",
        "1x USB 3.0, 1x USB 2.0"
      ],
      [
        "Hdmi",
        "HDMI 1.4"
      ],
      [
        "Клавиатура",
        "БДС кирилизация"
      ],
      [
        "Батерия",
        "41Wh"
      ],
      [
        "Тегло",
        "1.90 кг."
      ],
      [
        "Операционна система",
        "Без операционна система"
      ],
      [
        "Гаранция",
        "36 месеца гаранция"
      ],
      [
        "Четец за карти памет",
        "Да"
      ],
      [
        "Жак за микрофон/слушалки",
        "Да"
      ],
      [
        "LAN порт",
        "Не"
      ],
      [
        "4G/5G модул",
        "Не"
      ],
      [
        "Kensington lock",
        "Не"
      ],
      [
        "Четец за пръстови отпечатъци",
        "Да"
      ],
      [
        "Подсветка на клавиатурата",
        "Не"
      ]
    ],
    "brand": "Dell",
    "model": "Dell Pro 15 Essential PV15250",
    "sku": "AT-PV15250_RPLU_005_P8L_UBU",
    "slug": "dell-pro-15-essential-pv15250",
    "warranty": 36,
    "summary": "Intel Core i5-1334U (10-ядрен, 12-нишков, до 4.60GHz, 12MB Кеш) · Intel UHD Graphics (споделена памет) · 16GB (2x 8192MB) - DDR5, 4400MHz"
  },
  {
    "name": "ASUS Vivobook 15 X1504VA-BQ5760",
    "category": "laptopi",
    "url": "https://laptop.bg/laptops-asus-Vivobook_15_X1504_13th_Gen-asus_vivobook_15_x1504vabq5760",
    "image": "https://laptop.bg/system/images/618064/large/asus_vivobook_15_x1504vabq5760.png",
    "price": 449.0,
    "specs": [
      [
        "Процесор",
        "Intel Core 5 120U (10-ядрен, 12-нишков, до 5.00GHz, 12MB Кеш)"
      ],
      [
        "Видео карта",
        "Intel Graphics (споделена памет)"
      ],
      [
        "Оперативна памет",
        "8GB (1x 8192MB) - DDR5, 4800MHz"
      ],
      [
        "Памет",
        "256GB SSD NVMe"
      ],
      [
        "Екран",
        "15.6-инчов (39.62 см.) - 1920x1080 (Full HD), IPS матов"
      ],
      [
        "Свързаност",
        "Wi-Fi 802.11ax, Bluetooth 5.2"
      ],
      [
        "Вид лаптоп",
        "Ultrabook"
      ],
      [
        "Подходящ за",
        "Бизнес и образование"
      ],
      [
        "Цвят",
        "Син"
      ],
      [
        "Серия",
        "Vivobook 15 X1504 (13th Gen)"
      ],
      [
        "Оптично устройство",
        "без оптично устройство"
      ],
      [
        "Usb type-c",
        "2x USB 3.2 Gen 1 Type-C"
      ],
      [
        "Usb type-a",
        "2x USB 3.2 Gen 1 Type-A, 1x USB 2.0"
      ],
      [
        "Hdmi",
        "HDMI 1.4"
      ],
      [
        "Клавиатура",
        "Без кирилизация"
      ],
      [
        "Батерия",
        "42 Wh, 3-клетъчна"
      ],
      [
        "Тегло",
        "1.70 кг."
      ],
      [
        "Операционна система",
        "Без операционна система"
      ],
      [
        "Гаранция",
        "24 месеца международна гаранция"
      ],
      [
        "Четец за карти памет",
        "Не"
      ],
      [
        "Жак за микрофон/слушалки",
        "Да"
      ],
      [
        "LAN порт",
        "Не"
      ],
      [
        "4G/5G модул",
        "Не"
      ],
      [
        "Kensington lock",
        "Не"
      ],
      [
        "Четец за пръстови отпечатъци",
        "Не"
      ],
      [
        "Подсветка на клавиатурата",
        "Не"
      ]
    ],
    "brand": "ASUS",
    "model": "ASUS Vivobook 15 X1504VA-BQ5760",
    "sku": "AT-ASUS_VIVOBOOK_15_X1504VABQ5760",
    "slug": "asus-vivobook-15-x1504va-bq5760",
    "warranty": 24,
    "summary": "Intel Core 5 120U (10-ядрен, 12-нишков, до 5.00GHz, 12MB Кеш) · Intel Graphics (споделена памет) · 8GB (1x 8192MB) - DDR5, 4800MHz"
  },
  {
    "name": "Lenovo LOQ 17\" Gen 10",
    "category": "laptopi",
    "url": "https://laptop.bg/laptops-lenovo-LOQ_17_Gen_10-83JH00FLBM",
    "image": "https://laptop.bg/system/images/600491/large/83JH00FLBM.png",
    "price": 1549.0,
    "specs": [
      [
        "Процесор",
        "Intel Core i7-13650HX (14-ядрен, 20-нишков, до 4.90GHz, 24MB Кеш)"
      ],
      [
        "Видео карта",
        "NVIDIA GeForce RTX 5050 (8GB GDDR7)"
      ],
      [
        "Оперативна памет",
        "16GB (1x 16384MB) - DDR5, 4800MHz"
      ],
      [
        "Памет",
        "512GB SSD NVMe"
      ],
      [
        "Екран",
        "17.3-инчов (43.94 см.) - 1920x1080 (Full HD), 165Hz IPS матов"
      ],
      [
        "Свързаност",
        "LAN 10/100/1000 Мбит/сек, Wi-Fi 802.11ax, Bluetooth 5.2"
      ],
      [
        "Вид лаптоп",
        "Notebook"
      ],
      [
        "Подходящ за",
        "Умерен Гейминг"
      ],
      [
        "Цвят",
        "Сив"
      ],
      [
        "Серия",
        "LOQ 17 Gen 10"
      ],
      [
        "Оптично устройство",
        "Без оптично устройство"
      ],
      [
        "Usb type-c",
        "1x USB Type-C (с DisplayPort 1.4)"
      ],
      [
        "Usb type-a",
        "4x USB 3.2 Gen 1"
      ],
      [
        "Hdmi",
        "HDMI 2.1"
      ],
      [
        "Допълнителни функции",
        "*RGB подсветка"
      ],
      [
        "Клавиатура",
        "БДС кирилизация"
      ],
      [
        "Батерия",
        "60Wh"
      ],
      [
        "Тегло",
        "2.90 кг."
      ],
      [
        "Операционна система",
        "Без операционна система"
      ],
      [
        "Гаранция",
        "36 месеца международна гаранция"
      ],
      [
        "Четец за карти памет",
        "Не"
      ],
      [
        "Жак за микрофон/слушалки",
        "Да"
      ],
      [
        "LAN порт",
        "Да"
      ],
      [
        "4G/5G модул",
        "Не"
      ],
      [
        "Kensington lock",
        "Не"
      ],
      [
        "Четец за пръстови отпечатъци",
        "Не"
      ],
      [
        "Подсветка на клавиатурата",
        "Да"
      ]
    ],
    "brand": "Lenovo",
    "model": "Lenovo LOQ 17\" Gen 10",
    "sku": "AT-83JH00FLBM",
    "slug": "lenovo-loq-17-gen-10",
    "warranty": 36,
    "summary": "Intel Core i7-13650HX (14-ядрен, 20-нишков, до 4.90GHz, 24MB Кеш) · NVIDIA GeForce RTX 5050 (8GB GDDR7) · 16GB (1x 16384MB) - DDR5, 4800MHz"
  },
  {
    "name": "Philips 24E2N1100LB",
    "category": "monitori",
    "url": "https://laptop.bg/displays-philips-24E2N1100LB00",
    "image": "https://laptop.bg/system/images/540553/large/24E2N1100LB00.jpg",
    "price": 65.0,
    "specs": [
      [
        "Екран",
        "23.8 инча (60.45 см)"
      ],
      [
        "Резолюция",
        "1920 x 1080 (FHD)"
      ],
      [
        "Тип lcd матрица",
        "VA"
      ],
      [
        "Марка",
        "Philips"
      ],
      [
        "Покритие на дисплея",
        "Матово"
      ],
      [
        "Тип подсветка",
        "WLED"
      ],
      [
        "Яркост",
        "250cd/m²"
      ],
      [
        "Вградени технологии",
        "SmartImage"
      ],
      [
        "Контрастно съотношение",
        "4000:1"
      ],
      [
        "Време за реакция",
        "4ms"
      ],
      [
        "Гъстота на пикселите",
        "0.2745 x 0.2745 мм"
      ],
      [
        "Цветове на дисплея",
        "8-бита (16.7M цвята)"
      ],
      [
        "Ъгъл на наклон",
        "-5° до 20°"
      ],
      [
        "Vesa монтаж за стена",
        "100 x 100 мм"
      ],
      [
        "Размер (със стойка)",
        "54.1 x 18.0 x 41.6 см"
      ],
      [
        "Цвят на корпуса",
        "Черен"
      ],
      [
        "Hdmi портове",
        "1x HDMI 1.4"
      ],
      [
        "Vga портове",
        "1x VGA"
      ],
      [
        "Допълнителни функции",
        "EasyRead, Адаптивно синхронизиране, ключалка \"Кенсингтън\""
      ],
      [
        "Консумация на енергия",
        "18 kWh"
      ],
      [
        "Гаранция",
        "36 месеца гаранция"
      ],
      [
        "Touch екран",
        "Не"
      ],
      [
        "Портретен режим",
        "Не"
      ],
      [
        "Вградени колони",
        "Не"
      ],
      [
        "3.5мм жак",
        "Не"
      ],
      [
        "ТВ тунер",
        "Не"
      ]
    ],
    "brand": "Philips",
    "model": "Philips 24E2N1100LB",
    "sku": "AT-24E2N1100LB00",
    "slug": "philips-24e2n1100lb",
    "warranty": 36,
    "summary": "23.8 инча (60.45 см) · 1920 x 1080 (FHD) · VA"
  },
  {
    "name": "Lenovo ThinkVision S24-4e",
    "category": "monitori",
    "url": "https://laptop.bg/displays-lenovo-lenovo_thinkvision_s244e",
    "image": "https://laptop.bg/system/images/569043/large/lenovo_thinkvision_s244e.png",
    "price": 85.0,
    "specs": [
      [
        "Екран",
        "23.8 инча (60.45 см)"
      ],
      [
        "Резолюция",
        "1920 x 1080 (FHD)"
      ],
      [
        "Тип lcd матрица",
        "IPS"
      ],
      [
        "Честота на опресняване",
        "100Hz"
      ],
      [
        "Марка",
        "Lenovo"
      ],
      [
        "Покритие на дисплея",
        "Матово"
      ],
      [
        "Тип подсветка",
        "WLED"
      ],
      [
        "Извивка",
        "Без извивка"
      ],
      [
        "Яркост",
        "250cd/m²"
      ],
      [
        "Контрастно съотношение",
        "1 300:1 (Статичен)"
      ],
      [
        "Време за реакция",
        "4ms (Extreme), 6ms (Typical)"
      ],
      [
        "Гъстота на пикселите",
        "0.2745 x 0.2745 мм"
      ],
      [
        "Цветове на дисплея",
        "8-бита (16.7M цвята)"
      ],
      [
        "Цветови спектър",
        "99% sRGB"
      ],
      [
        "Ъгъл на наклон",
        "-5° до 22°"
      ],
      [
        "Vesa монтаж за стена",
        "100 x 100 мм"
      ],
      [
        "Размер (със стойка)",
        "539.8 x 402.9 x 180.0 мм"
      ],
      [
        "Цвят на корпуса",
        "Черен"
      ],
      [
        "Hdmi портове",
        "1x HDMI 1.4"
      ],
      [
        "Vga портове",
        "1x VGA"
      ],
      [
        "Консумация на енергия",
        "16W"
      ],
      [
        "Гаранция",
        "36 месеца гаранция"
      ],
      [
        "Touch екран",
        "Не"
      ],
      [
        "Портретен режим",
        "Не"
      ],
      [
        "Вградени колони",
        "Не"
      ],
      [
        "3.5мм жак",
        "Не"
      ],
      [
        "ТВ тунер",
        "Не"
      ]
    ],
    "brand": "Lenovo",
    "model": "Lenovo ThinkVision S24-4e",
    "sku": "AT-LENOVO_THINKVISION_S244E",
    "slug": "lenovo-thinkvision-s24-4e",
    "warranty": 36,
    "summary": "23.8 инча (60.45 см) · 1920 x 1080 (FHD) · IPS"
  },
  {
    "name": "AOC C24G42E",
    "category": "monitori",
    "url": "https://laptop.bg/displays-aoc-aoc_c24g42e",
    "image": "https://laptop.bg/system/images/523923/large/aoc_c24g42e.png",
    "price": 89.0,
    "specs": [
      [
        "Екран",
        "23.6 инча (59.94 см)"
      ],
      [
        "Резолюция",
        "1920 x 1080 (FHD)"
      ],
      [
        "Тип lcd матрица",
        "VA"
      ],
      [
        "Честота на опресняване",
        "180Hz"
      ],
      [
        "Марка",
        "AOC"
      ],
      [
        "Покритие на дисплея",
        "Матово"
      ],
      [
        "Тип подсветка",
        "WLED"
      ],
      [
        "Извивка",
        "1500R"
      ],
      [
        "Яркост",
        "250cd/m²"
      ],
      [
        "Hdr",
        "HDR10"
      ],
      [
        "Вградени технологии",
        "Adaptive Sync"
      ],
      [
        "Контрастно съотношение",
        "3 000:1 (Статичен)"
      ],
      [
        "Време за реакция",
        "4ms (GTG), 0.5ms ( MPRT)"
      ],
      [
        "Гъстота на пикселите",
        "0.3114 x 0.3114 мм"
      ],
      [
        "Цветове на дисплея",
        "8-бита (16.7M цвята)"
      ],
      [
        "Цветови спектър",
        "88.8% DCI-P3"
      ],
      [
        "Ъгъл на наклон",
        "-5° до 23°"
      ],
      [
        "Vesa монтаж за стена",
        "100 x 100 мм"
      ],
      [
        "Размер (със стойка)",
        "536.7 x 422.6 x 193.9 мм"
      ],
      [
        "Цвят на корпуса",
        "Черен"
      ],
      [
        "Вградени говорители",
        "2x 2W"
      ],
      [
        "Displayport портове",
        "1x DisplayPort 1.4"
      ],
      [
        "Hdmi портове",
        "2x HDMI 2.0"
      ],
      [
        "Консумация на енергия",
        "17W"
      ],
      [
        "Гаранция",
        "36 месеца гаранция"
      ],
      [
        "Touch екран",
        "Не"
      ],
      [
        "Портретен режим",
        "Не"
      ],
      [
        "Вградени колони",
        "Да"
      ],
      [
        "3.5мм жак",
        "Да"
      ],
      [
        "ТВ тунер",
        "Не"
      ]
    ],
    "brand": "AOC",
    "model": "AOC C24G42E",
    "sku": "AT-AOC_C24G42E",
    "slug": "aoc-c24g42e",
    "warranty": 36,
    "summary": "23.6 инча (59.94 см) · 1920 x 1080 (FHD) · VA"
  },
  {
    "name": "MSI MPG Infinite X3 AI 2NVZ7-1062EU",
    "category": "geymarski-kompyutri",
    "url": "https://laptop.bg/computers-msi-MPG_Infinite_X3_AI_2nd-msi_mpg_infinite_x3_ai_2nvz71062eu",
    "image": "https://laptop.bg/system/images/560608/large/MPG_Infinite_X3_AI_2nd.png",
    "price": 10999.0,
    "specs": [
      [
        "Процесор",
        "Intel Core Ultra 7 270K (24-ядрен, 24-нишков, 3.20 - 5.50GHz, 36MB кеш)"
      ],
      [
        "Видеокарта",
        "NVIDIA GeForce RTX 5090 (32GB GDDR7)"
      ],
      [
        "Оперативна памет",
        "64GB (2x 32768MB) - DDR5, 5600MHz"
      ],
      [
        "Solid state drive (ssd)",
        "1TB SSD NVMe"
      ],
      [
        "Свързаност",
        "LAN 10/100/1000 Мбит/сек, Wi-Fi 6E 802.11ax, Bluetooth 5.3"
      ],
      [
        "Платформа",
        "Intel"
      ],
      [
        "Подходящ за",
        "Тежко игрово натоварване"
      ],
      [
        "Размер",
        "Стандартни"
      ],
      [
        "Цвят",
        "Черен"
      ],
      [
        "Серия",
        "MPG Infinite X3 AI 2nd"
      ],
      [
        "Дънна платка",
        "Intel Z890"
      ],
      [
        "Охладител",
        "360mm AIO Водно Охлаждане"
      ],
      [
        "Твърд диск",
        "Без твърд диск"
      ],
      [
        "Оптично устройство",
        "Без оптично устройство"
      ],
      [
        "Интерфейси",
        "Преден панел: 1x USB Type-C 2x USB 3.0 1x порт за микрофон 1x порт за слушалки Заден панел: 2x USB 3.0 4x USB 2.0 1x HDMI 2.1b 3x DisplayPort 2.1b PS/2 RJ-45 3x Аудио жака 2x Wi-Fi Antenna"
      ],
      [
        "Допълнителна информация",
        "Слотове за разширение: 4x M.2 2280 слота (1x PCIe Gen5 x4, 1x SATA/PCIe Gen4 x4 Combo, 2x PCIe Gen4 x4) 1x 2.5\" Drive bays 2x 3.5\" Drive bays 4x SATA connectors"
      ],
      [
        "Захранване",
        "1200W (80Plus Gold)"
      ],
      [
        "Операционна система",
        "Microsoft Windows 11 Home (64-битова)"
      ],
      [
        "Гаранция",
        "24 месеца гаранция"
      ],
      [
        "HDMI / Display port",
        "Да"
      ],
      [
        "С мишка и клавиатура",
        "Не"
      ]
    ],
    "brand": "MSI",
    "model": "MSI MPG Infinite X3 AI 2NVZ7-1062EU",
    "sku": "AT-MSI_MPG_INFINITE_X3_AI_2NVZ71062EU",
    "slug": "msi-mpg-infinite-x3-ai-2nvz7-1062eu",
    "warranty": 24,
    "summary": "Intel Core Ultra 7 270K (24-ядрен, 24-нишков, 3.20 - 5.50GHz, 36MB кеш) · NVIDIA GeForce RTX 5090 (32GB GDDR7) · 64GB (2x 32768MB) - DDR5, 5600MHz"
  },
  {
    "name": "HP ProDesk 4 SFF G1i",
    "category": "ofis-kompyutri",
    "url": "https://laptop.bg/computers-hp-ProDesk_4_SFF_G1i-hp_prodesk_4_sff_g1i_9H7K2ET",
    "image": "https://laptop.bg/system/images/558522/large/ProDesk_4_SFF_G1i.png",
    "price": 1249.0,
    "specs": [
      [
        "Процесор",
        "Intel Core Ultra 7 265 (20-ядрен, 20-нишков, 1.80 - 5.30GHz, 30MB кеш)"
      ],
      [
        "Видеокарта",
        "Intel Graphics (споделена памет)"
      ],
      [
        "Оперативна памет",
        "16GB (1x 16384MB) - DDR5, 5600MHz"
      ],
      [
        "Solid state drive (ssd)",
        "512GB SSD NVMe"
      ],
      [
        "Свързаност",
        "LAN 100/1000 Мбит/сек, Wi-Fi 802.11ax, Bluetooth 5.4"
      ],
      [
        "Платформа",
        "Intel"
      ],
      [
        "Подходящ за",
        "Бизнес и образование"
      ],
      [
        "Размер",
        "Компактни"
      ],
      [
        "Цвят",
        "Черен"
      ],
      [
        "Серия",
        "ProDesk 4 SFF G1i"
      ],
      [
        "Дънна платка",
        "Intel Q870"
      ],
      [
        "Твърд диск",
        "Без твърд диск"
      ],
      [
        "Оптично устройство",
        "Без оптично устройство"
      ],
      [
        "Интерфейси",
        "Преден панел: 1x USB Type-C 3x USB 3.0 Комбиниран жак за микрофон/слушалки Заден панел: 1x DisplayPort 1.2 1x HDMI 2.1 2x USB 3.0 3x USB 2.0 RJ-45 1x Аудио изход"
      ],
      [
        "Допълнителна информация",
        "Слотове за разширение: 1x M.2 2230 2x M.2 2280 1x PCIe 4 x1 1x PCIe 4 x16 В комплекта са включени мишка и клавиатура!"
      ],
      [
        "Захранване",
        "280W"
      ],
      [
        "Операционна система",
        "Microsoft Windows 11 Pro (64-битова)"
      ],
      [
        "Гаранция",
        "36 месеца гаранция"
      ],
      [
        "HDMI / Display port",
        "Да"
      ],
      [
        "С мишка и клавиатура",
        "Да"
      ]
    ],
    "brand": "HP",
    "model": "HP ProDesk 4 SFF G1i",
    "sku": "AT-HP_PRODESK_4_SFF_G1I_9H7K2ET",
    "slug": "hp-prodesk-4-sff-g1i",
    "warranty": 36,
    "summary": "Intel Core Ultra 7 265 (20-ядрен, 20-нишков, 1.80 - 5.30GHz, 30MB кеш) · Intel Graphics (споделена памет) · 16GB (1x 16384MB) - DDR5, 5600MHz"
  },
  {
    "name": "Lenovo ThinkCentre neo 50s Gen 6",
    "category": "ofis-kompyutri",
    "url": "https://laptop.bg/computers-lenovo-_ThinkCentre_neo_50s_Gen_6-13DM0005BL",
    "image": "https://laptop.bg/system/images/560671/large/_ThinkCentre_neo_50s_Gen_6.jpg",
    "price": 1289.0,
    "specs": [
      [
        "Процесор",
        "Intel Core Ultra 3 205 (8-ядрен, 8-нишков, 4.90GHz, 15MB кеш)"
      ],
      [
        "Видеокарта",
        "Intel Arc A310 4GB GDDR6"
      ],
      [
        "Оперативна памет",
        "16GB (1x 16384MB) - DDR5, 5600MHz"
      ],
      [
        "Solid state drive (ssd)",
        "512GB SSD NVMe"
      ],
      [
        "Свързаност",
        "LAN 10/100/1000 Мбит/сек, Wi-Fi 802.11ax, Bluetooth 5.3"
      ],
      [
        "Платформа",
        "Intel"
      ],
      [
        "Подходящ за",
        "Бизнес и образование"
      ],
      [
        "Размер",
        "Компактни"
      ],
      [
        "Цвят",
        "Черен"
      ],
      [
        "Серия",
        "ThinkCentre neo 50s Gen 6"
      ],
      [
        "Дънна платка",
        "Intel B860"
      ],
      [
        "Твърд диск",
        "Без твърд диск"
      ],
      [
        "Оптично устройство",
        "Без оптично устройство"
      ],
      [
        "Интерфейси",
        "Преден панел: 1x USB Type-C 2x USB 3.2 Gen 1 1x порт за микрофон Комбиниран жак за микрофон/слушалки три в едно четец на карти Заден панел: 1x DisplayPort 1.4 1x HDMI 2.1 2x USB 3.2 Gen 1 2x USB 2.0 RJ-45 1x line-out"
      ],
      [
        "Допълнителна информация",
        "Слотове за разширение: 1x PCIe 4.0 x16 1x PCIe 3.0 x1 3x M.2 слот (един за WLAN и два за SSD) 1x 3.5\" HDD В комплекта са включени мишка и клавиатура!"
      ],
      [
        "Захранване",
        "260W"
      ],
      [
        "Операционна система",
        "Без операционна система"
      ],
      [
        "Гаранция",
        "36 месеца гаранция"
      ],
      [
        "Клавиатура",
        "Кирилизация"
      ],
      [
        "HDMI / Display port",
        "Да"
      ],
      [
        "С мишка и клавиатура",
        "Да"
      ]
    ],
    "brand": "Lenovo",
    "model": "Lenovo ThinkCentre neo 50s Gen 6",
    "sku": "AT-13DM0005BL",
    "slug": "lenovo-thinkcentre-neo-50s-gen-6",
    "warranty": 36,
    "summary": "Intel Core Ultra 3 205 (8-ядрен, 8-нишков, 4.90GHz, 15MB кеш) · Intel Arc A310 4GB GDDR6 · 16GB (1x 16384MB) - DDR5, 5600MHz"
  },
  {
    "name": "Corsair M75 WIRELESS Lightweight RGB Gaming Mouse, Black (EU)",
    "category": "mishki",
    "url": "https://laptop.bg/mice-corsair-CH931D010EU",
    "image": "https://laptop.bg/system/images/539328/large/CH931D010EU.png",
    "price": 75.0,
    "specs": [
      [
        "Тип сензор",
        "Оптичен"
      ],
      [
        "Чувствителност [dpi]",
        "26000"
      ],
      [
        "Свързаност",
        "Безжична+Bluetooth"
      ],
      [
        "Марка",
        "Corsair"
      ],
      [
        "Цвят",
        "Черна"
      ],
      [
        "Описание",
        "Характеристики на мишката DPI честоти: 26000 Polling Rate: 1000 Hz Брой бутони: 6 Материал на конструкцията: Пластмаса Тегло: 89 гр. Свързаност Интерфейс: Bluetooth/RF/2.4 GHz/USB Тип батерия:Презареждаща се Живот на батерията: 2.4GHz SLIPSTREAM: до 105 часа | Bluetooth®: До 210 часа Функции Подходящ за лява и дясна ръка Колело за превъртане Вградена памет RGB подсветка Максимално ускорение 50 G Макс. скорост на движението 650 in/sec Съвместимост Поддръжка на операционна система: PC, Mac"
      ],
      [
        "Тегло [Грама]",
        "89"
      ],
      [
        "Гаранция",
        "24 месеца гаранция"
      ],
      [
        "Програмируеми бутони",
        "Да"
      ],
      [
        "Подсветка",
        "Да"
      ]
    ],
    "brand": "Corsair",
    "model": "Corsair M75 WIRELESS Lightweight RGB Gaming Mouse, Black (EU)",
    "sku": "AT-CH931D010EU",
    "slug": "corsair-m75-wireless-lightweight-rgb-gaming-mouse-black-eu",
    "warranty": 24,
    "summary": "Оптичен · 26000 · Безжична+Bluetooth"
  },
  {
    "name": "Razer Viper V3 Pro Black",
    "category": "mishki",
    "url": "https://laptop.bg/mice-razer-RZ0105120100R3G1",
    "image": "https://laptop.bg/system/images/461771/large/RZ0105120100R3G1.png",
    "price": 95.0,
    "specs": [
      [
        "Тип сензор",
        "Оптичен"
      ],
      [
        "Чувствителност [dpi]",
        "35000"
      ],
      [
        "Свързаност",
        "2.4 GHz или USB кабел"
      ],
      [
        "Марка",
        "Razer"
      ],
      [
        "Цвят",
        "Черна"
      ],
      [
        "Описание",
        "Характеристики на мишката DPI честоти: 35000 Polling Rate: 8000 Hz Брой бутони: 6 Материал на конструкцията: Пластмаса Тегло: 54 гр. Размери: 127.1 x 63.9 x 39.9 мм Свързаност Интерфейс: Безжичен донгъл Razer HyperPolling , Razer HyperSpeed Wireless/К абел от USB Type A към USB Type C Обхват на безжичната връзка: 10 метра Тип батерия: Презареждащи се Живот на батерията: До 95 часа живот на батерията Функции Програмируеми бутони: 6 бутона Вградена памет: 1 профил"
      ],
      [
        "Тегло [Грама]",
        "54"
      ],
      [
        "Гаранция",
        "24 месеца гаранция"
      ],
      [
        "Програмируеми бутони",
        "Да"
      ],
      [
        "Подсветка",
        "Не"
      ],
      [
        "Сензор",
        "Focus Pro 35K Gen-2"
      ],
      [
        "Ускорение",
        "70 G"
      ],
      [
        "Максимална скорост",
        "750 IPS"
      ],
      [
        "Плъзгачи",
        "100% PTFE"
      ],
      [
        "Живот на превключвателите",
        "90 млн. натискания"
      ],
      [
        "Автономност",
        "95 / 62 / 40 / 17 часа при 1000 / 2000 / 4000 / 8000 Hz"
      ]
    ],
    "brand": "Razer",
    "model": "Razer Viper V3 Pro Black",
    "sku": "AT-RZ0105120100R3G1",
    "slug": "razer-viper-v3-pro-black",
    "warranty": 24,
    "summary": "Оптичен · 35000 · 2.4 GHz или USB кабел"
  },
  {
    "name": "Logitech MX Master 3S Performance Wireless Mouse, GRAPHITE",
    "category": "mishki",
    "url": "https://laptop.bg/mice-logitech-910007501",
    "image": "https://laptop.bg/system/images/550470/large/910007501.jpg",
    "price": 85.0,
    "specs": [
      [
        "Тип сензор",
        "Оптичен"
      ],
      [
        "Чувствителност [dpi]",
        "200–8000"
      ],
      [
        "Свързаност",
        "Bluetooth Low Energy или Logi Bolt"
      ],
      [
        "Марка",
        "Logitech"
      ],
      [
        "Цвят",
        "Черна"
      ],
      [
        "Описание",
        "Характеристики на мишката DPI честоти: 200-8000 Брой бутони: 7 Материал на конструкцията: Пластмаса Тегло: 141 гр. Размери: 124.9 x 84.3 x 51 мм Свързаност Интерфейс: Bluetooth Low Energy Technology Тип батерия: Презареждаща се Функции Бутон за жестове Колелце за палец Колелце за превъртане Сензор: Darkfield high precision Съвместимост Поддръжка на операционна система: Изисква Bluetooth Low Energy Technology, разработена за лаптопи Intel® Evo™ Windows 10, 11 или по-нова версия macOS 10.15 или по-нова версия Linux*, ChromeOS™*, iPadOS* 14 или по-нова версия Android™* 8.0 или по-нова версия, Не е съвместима с технологията Logitech Unifying USB Receiver. (*Основните функции на устройството ще се поддържат без софтуер за системи, различни от Windows и macOS), USB приемник Logi Bolt: Изисквания: Наличен USB-A порт Windows 10, 11 или по-нова версия macOS 10.15 или по-нова версия Linux*, ChromeOS*. (*Основните функции на устройството ще се поддържат без софтуер за системи, различни от Windows и macOS)"
      ],
      [
        "Тегло [Грама]",
        "141"
      ],
      [
        "Гаранция",
        "24 месеца"
      ],
      [
        "Програмируеми бутони",
        "Да"
      ],
      [
        "Подсветка",
        "Не"
      ]
    ],
    "brand": "Logitech",
    "model": "Logitech MX Master 3S Performance Wireless Mouse, GRAPHITE",
    "sku": "AT-910007501",
    "slug": "logitech-mx-master-3s-performance-wireless-mouse-graphite",
    "warranty": 24,
    "summary": "Оптичен · 200–8000 · Bluetooth Low Energy или Logi Bolt"
  },
  {
    "name": "Dark Project ALU87B Celestial",
    "category": "klaviaturi",
    "url": "https://laptop.bg/keyboards-darkproject-FSHDPKDALU87BCEL",
    "image": "https://laptop.bg/system/images/497755/large/FSHDPKDALU87BCEL.png",
    "price": 55.0,
    "specs": [
      [
        "Тип",
        "Механична"
      ],
      [
        "Тип суич",
        "Линеен"
      ],
      [
        "Формат",
        "Tenkeyless (TKL)"
      ],
      [
        "Свързаност",
        "С кабел"
      ],
      [
        "Марка",
        "Dark project"
      ],
      [
        "Цвят",
        "Черен"
      ],
      [
        "Вид бутони",
        "Стандартни"
      ],
      [
        "Описание",
        "Характеристики на клавиатурата Key Rollover: Full Подсветка: RGB Размер: 369 x 142 x 43 мм Тип на кабела: оплетка, разглобяема от USB-C към USB-A Дължина на кабела: 1.8 м Суичoве Суич: g3ms Voidstone - безшумен, предварително смазан Сила на задействане: 50 гр. Разстояние на задействане: 2 мм Свързаност Тип на връзката: USB Допълнителни функции RGB настройки, макроси, пренасочване на клавиши Мултимедийни функции Keycap&Switch Puller 2в1 4 допълнителни гумени крачета 4 допълнителни превключвателя g3ms Voidstone Допълнителни пружини, винтове, вложки Комплект минималистични бели допълнителни капачки за ключове 3 минималистични виолетови допълнителни капачки за ключове Съвместимост Поддръжка на операционна система: Windows 10, Windows 11"
      ],
      [
        "Гаранция",
        "24 месеца гаранция"
      ],
      [
        "Комплект с мишка",
        "Не"
      ],
      [
        "Подсветка",
        "Да"
      ],
      [
        "Подходяща за Mac",
        "Не"
      ],
      [
        "Подходяща за гейминг",
        "Да"
      ],
      [
        "Подходяща за работа",
        "Не"
      ],
      [
        "Съвместима с PS",
        "Не"
      ],
      [
        "Мултимедийни бутони",
        "Да"
      ],
      [
        "БДС Кирилизация",
        "Не"
      ]
    ],
    "brand": "Dark Project",
    "model": "Dark Project ALU87B Celestial",
    "sku": "AT-FSHDPKDALU87BCEL",
    "slug": "dark-project-alu87b-celestial",
    "warranty": 24,
    "summary": "Механична · Линеен · Tenkeyless (TKL)"
  },
  {
    "name": "Logitech K120 OEM",
    "category": "klaviaturi",
    "url": "https://laptop.bg/keyboards-logitech-920002644",
    "image": "https://laptop.bg/system/images/112930/large/920002644.jpg",
    "price": 15.0,
    "specs": [
      [
        "Формат",
        "Пълноразмерна"
      ],
      [
        "Свързаност",
        "С кабел"
      ],
      [
        "Марка",
        "Logitech"
      ],
      [
        "Цвят",
        "Черен"
      ],
      [
        "Описание",
        "Нископрофилни клавиши, пълноразмерен F ред, USB. Поддръжка на Windows XP, Vista, 7 и 8 и Linux с ядро 2.6 или по-ново."
      ],
      [
        "Гаранция",
        "36 месеца гаранция"
      ],
      [
        "Комплект с мишка",
        "Не"
      ],
      [
        "Подсветка",
        "Не"
      ],
      [
        "Подходяща за Mac",
        "Не"
      ],
      [
        "Подходяща за гейминг",
        "Не"
      ],
      [
        "Подходяща за работа",
        "Не"
      ],
      [
        "Съвместима с PS",
        "Не"
      ],
      [
        "Мултимедийни бутони",
        "Не"
      ]
    ],
    "brand": "Logitech",
    "model": "Logitech K120 OEM",
    "sku": "AT-920002644",
    "slug": "logitech-k120-oem",
    "warranty": 36,
    "summary": "Пълноразмерна · С кабел · Logitech"
  },
  {
    "name": "SteelSeries Arctis Nova 1P, White",
    "category": "slushalki",
    "url": "https://laptop.bg/headphones-steelseries-Arctis_1-STEELHEAD61612",
    "image": "https://laptop.bg/system/images/372253/large/STEELHEAD61612.png",
    "price": 59.0,
    "specs": [
      [
        "Тип",
        "Over-Ear (пълноразмерни)"
      ],
      [
        "Вид свързване",
        "Жак 3.5mm"
      ],
      [
        "Цвят",
        "Бели"
      ],
      [
        "Гаранция",
        "24 месеца"
      ],
      [
        "Честотен обхват",
        "20-22,000 Hz"
      ],
      [
        "Импеданс (ОМ)",
        "36"
      ],
      [
        "Драйвъри",
        "40 мм"
      ],
      [
        "Допълнителни функции",
        "360° пространствено аудио, Тип микрофон ClearCast Gen 2 - напълно прибираща се стрела, Удобни вградени контроли с колелце за сила на звука и бутон за изключване на звука на слушалките"
      ],
      [
        "Честотен обхват на микрофона",
        "100-10 000 Hz"
      ],
      [
        "Дължина на кабел",
        "3,5 мм аудиокабел до 3,5 мм аудиокабел - от 5 полюса до 4 полюса ( 1,2 м), Двоен 3,5 мм удължител ( 1,5 м)"
      ],
      [
        "Интерфейс",
        "3.5 мм"
      ],
      [
        "Материал на корпуса",
        "Пластмаса"
      ],
      [
        "Материал на наушниците",
        "Еко кожа"
      ],
      [
        "Поддръжка на операционна система",
        "GG + Sonar Audio Software Suite: Windows 10 и повече; GG + Engine: Windows 8.1 и повече, Mac OS 10.13 и повече"
      ],
      [
        "Геймърски",
        "Да"
      ],
      [
        "Професионални",
        "Не"
      ],
      [
        "Безжични",
        "Не"
      ],
      [
        "Микрофон",
        "Да"
      ],
      [
        "Шумопотискащи",
        "Да"
      ],
      [
        "Сваляем микрофон",
        "Не"
      ],
      [
        "Шумозаглушаващ микрофон",
        "Не"
      ],
      [
        "Регулируема лента за глава",
        "Да"
      ],
      [
        "Завъртане на наушниците",
        "Не"
      ],
      [
        "Водоустойчивост",
        "Не"
      ],
      [
        "Възможност за свързване с кабел",
        "Да"
      ]
    ],
    "brand": "SteelSeries",
    "model": "SteelSeries Arctis Nova 1P, White",
    "sku": "AT-STEELHEAD61612",
    "slug": "steelseries-arctis-nova-1p-white",
    "warranty": 24,
    "summary": "Over-Ear (пълноразмерни) · Жак 3.5mm · Бели"
  },
  {
    "name": "Lenovo USB-A Wired Stereo Headset Gen 2",
    "category": "slushalki",
    "url": "https://laptop.bg/headphones-lenovo-Stereo_Gen_2-4XD1P83425",
    "image": "https://laptop.bg/system/images/525372/large/4XD1P83425.jpg",
    "price": 15.0,
    "specs": [
      [
        "Тип",
        "On-Ear (стандартни)"
      ],
      [
        "Вид свързване",
        "USB"
      ],
      [
        "Серия",
        "Stereo Gen 2"
      ],
      [
        "Цвят",
        "Черни"
      ],
      [
        "Гаранция",
        "24 месеца"
      ],
      [
        "Геймърски",
        "Не"
      ],
      [
        "Професионални",
        "Не"
      ],
      [
        "Безжични",
        "Не"
      ],
      [
        "Микрофон",
        "Да"
      ],
      [
        "Шумопотискащи",
        "Не"
      ],
      [
        "Сваляем микрофон",
        "Не"
      ],
      [
        "Шумозаглушаващ микрофон",
        "Не"
      ],
      [
        "Регулируема лента за глава",
        "Не"
      ],
      [
        "Завъртане на наушниците",
        "Не"
      ],
      [
        "Водоустойчивост",
        "Не"
      ],
      [
        "Възможност за свързване с кабел",
        "Да"
      ]
    ],
    "brand": "Lenovo",
    "model": "Lenovo USB-A Wired Stereo Headset Gen 2",
    "sku": "AT-4XD1P83425",
    "slug": "lenovo-usb-a-wired-stereo-headset-gen-2",
    "warranty": 24,
    "summary": "On-Ear (стандартни) · USB · Stereo Gen 2"
  }
]
$catalog$::jsonb) loop
        select id into strict category_key from public.categories where slug = item->>'category';
        select id into brand_key from public.brands where lower(name) = lower(item->>'brand');
        if brand_key is null then
            insert into public.brands(name,slug)
            values (item->>'brand',replace(lower(item->>'brand'),' ','-')) returning id into brand_key;
        end if;
        insert into public.products(sku,slug,name,model,description,brand_id,category_id,price,stock,warranty_months,is_active)
        values(item->>'sku',item->>'slug',item->>'name',item->>'model',item->>'summary',brand_key,category_key,
               (item->>'price')::numeric,5,(item->>'warranty')::int,true)
        on conflict(sku) do nothing returning id into product_key;
        if product_key is null then
            if not exists (select 1 from public.products where sku=item->>'sku' and slug=item->>'slug') then
                raise exception 'SKU conflict: %', item->>'sku';
            end if;
            continue;
        end if;
        insert into public.product_specs(product_id,name,value,sort_order)
        select product_key,spec->>0,spec->>1,position::int
        from jsonb_array_elements(item->'specs') with ordinality as fields(spec,position);
        insert into public.product_images(product_id,url,is_main,sort_order)
        values(product_key,item->>'image',true,1);
    end loop;
    update public.products set is_active=false
    where sku in ('AT-1001','AT-1002','AT-2001','AT-2002','AT-3001','AT-3002','AT-4001','AT-5001') and is_active;
end
$import$;
commit;
