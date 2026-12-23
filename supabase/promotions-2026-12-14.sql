-- AllTech, 2026-12-14. Demo inventory: 5 units. EUR reference prices are supplier RRPs, not price history.
-- Sources and exact manufacturer codes are in each item. Philips dimensions:
-- https://www.documents.philips.com/assets/20240321/3e84b1c95f8041d9b86db13a015b0e11.pdf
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
    "name": "HP 15-fc1002nu",
    "slug": "hp-15-fc1002nu-dy3g7ea",
    "sku": "AT-RRP-DY3G7EA",
    "model": "DY3G7EA",
    "source": "https://laptop.bg/laptops-hp-15_fc10-hp_15fc1002nu",
    "category": "laptopi",
    "brand": "HP",
    "description": "Ryzen 3 7320U · 8 GB LPDDR5 · 512 GB NVMe SSD",
    "price": 459,
    "rrp": 729,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/613029/normal/hp_15fc1002nu.png",
      "https://laptop.bg/system/images/613027/normal/hp_15fc1002nu.png",
      "https://laptop.bg/system/images/613026/normal/hp_15fc1002nu.png",
      "https://laptop.bg/system/images/613028/normal/hp_15fc1002nu.png"
    ],
    "specs": [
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
        "Сив"
      ],
      [
        "Серия",
        "15-fc10"
      ],
      [
        "Процесор",
        "AMD Ryzen™ 3 7320U (4-ядрен, 8-нишков, 2.40 - 4.10GHz, 4MB Кеш)"
      ],
      [
        "Оперативна памет",
        "8GB (1x 8192MB) - LPDDR5, 5500MHz"
      ],
      [
        "Видео карта",
        "AMD Radeon™ 610M Graphics (споделена памет)"
      ],
      [
        "Памет",
        "512GB SSD NVMe"
      ],
      [
        "Екран",
        "15.6-инчов (39.62 см.) - 1920x1080 (Full HD), матов"
      ],
      [
        "Оптично устройство",
        "Без оптично устройство"
      ],
      [
        "USB type-c",
        "1x USB Type-C"
      ],
      [
        "USB type-a",
        "2x USB 3.0"
      ],
      [
        "HDMI",
        "HDMI 1.4b"
      ],
      [
        "Клавиатура",
        "БДС кирилизация"
      ],
      [
        "Свързаност",
        "Wi-Fi 802.11ax, Bluetooth 5.4"
      ],
      [
        "Батерия",
        "41Wh, 3-клетъчна"
      ],
      [
        "Захранване",
        "45 W USB Type-C захранващ адаптер"
      ],
      [
        "Тегло",
        "1.59 кг."
      ],
      [
        "Операционна система",
        "Без операционна система"
      ],
      [
        "Антивирусна",
        "Без допълнителна антивирусна"
      ],
      [
        "USB хъб",
        "Без usb хъб"
      ],
      [
        "Гаранция",
        "24 месеца гаранция (12 месеца международна гаранция)"
      ],
      [
        "Офис програма",
        "Без офис програма"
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
    ]
  },
  {
    "name": "MSI MAG Infinite S AI 2NVM5",
    "slug": "msi-mag-infinite-s-ai-2nvm5-9s6-b943211-047",
    "sku": "AT-RRP-9S6-B943211-047",
    "model": "9S6-B943211-047",
    "source": "https://laptop.bg/computers-msi-MAG_Infinite_S_AI-msi_mag_infinite_s_ai_2nvm5",
    "category": "geymarski-kompyutri",
    "brand": "MSI",
    "description": "Core Ultra 5 225F · GeForce RTX 5060 Ti 8 GB · 16 GB DDR5 · 1 TB NVMe SSD",
    "price": 1999,
    "rrp": 2179,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/628594/normal/msi_mag_infinite_s_ai_2nvm5.jpg",
      "https://laptop.bg/system/images/628595/normal/msi_mag_infinite_s_ai_2nvm5.jpg",
      "https://laptop.bg/system/images/628592/normal/msi_mag_infinite_s_ai_2nvm5.jpg",
      "https://laptop.bg/system/images/628591/normal/msi_mag_infinite_s_ai_2nvm5.jpg",
      "https://laptop.bg/system/images/628593/normal/msi_mag_infinite_s_ai_2nvm5.jpg"
    ],
    "specs": [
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
        "MAG Infinite S AI"
      ],
      [
        "Дънна платка",
        "Intel H810"
      ],
      [
        "Процесор",
        "Intel Core Ultra 5 225F (10-ядрен, 10-нишков, 2.70 - 4.90GHz, 20MB кеш)"
      ],
      [
        "Видеокарта",
        "NVIDIA GeForce RTX 5060 Ti Ventus 2X Plus (8GB GDDR7)"
      ],
      [
        "Оперативна памет",
        "16GB (2x 8192MB) - DDR5, 5600MHz"
      ],
      [
        "Solid state drive (ssd)",
        "1TB SSD NVMe"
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
        "Свързаност",
        "LAN 10/100/1000/2500 Мбит/сек, Wi-Fi 802.11ax, Bluetooth 5.2"
      ],
      [
        "Интерфейси",
        "Преден панел: 1x USB Type-C 1x USB 3.0 1x Mic-in 1x Изход за слушалки Заден панел: 1x DisplayPort 1.4 2x USB 3.2 Gen 1 4x USB 2.0 RJ45 (1G LAN) 1x PS/2 комбиниран порт 3x аудио жака 2x порта за Wi-Fi антена 1x HDMI"
      ],
      [
        "Допълнителна информация",
        "1x M.2 2280 SSD (SATA/PCIe Gen3 x4 Combo) 1x 3.5” Drive bay 2x 2.5” Drive bays"
      ],
      [
        "Захранване",
        "500W"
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
    ]
  },
  {
    "name": "Philips 24E1N1100A/00",
    "slug": "philips-24e1n1100a-00",
    "sku": "AT-RRP-24E1N1100A/00",
    "model": "24E1N1100A/00",
    "source": "https://laptop.bg/displays-philips-philips_24e1n1100a00",
    "category": "monitori",
    "brand": "Philips",
    "description": "23,8″ IPS екран с Full HD резолюция, 100 Hz и два вградени говорителя по 2 W.",
    "price": 69,
    "rrp": 90,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/459556/normal/philips_24e1n1100a00.png",
      "https://laptop.bg/system/images/459554/normal/philips_24e1n1100a00.png",
      "https://laptop.bg/system/images/459555/normal/philips_24e1n1100a00.png",
      "https://laptop.bg/system/images/459552/normal/philips_24e1n1100a00.png",
      "https://laptop.bg/system/images/459553/normal/philips_24e1n1100a00.png"
    ],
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
        "Adaptive Sync"
      ],
      [
        "Контрастно съотношение",
        "1 300:1 (Статичен), Mega Infinity DCR"
      ],
      [
        "Време за реакция",
        "4ms (GTG)"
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
        "102.66% sRGB, 81.39% DCI-P3, 87.82% Adobe RGB, 89.36% NTSC"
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
        "Размери със стойка",
        "541 × 416 × 180 мм"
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
        "HDMI портове",
        "1x HDMI 1.4"
      ],
      [
        "Vga портове",
        "1x VGA"
      ],
      [
        "Консумация на енергия",
        "14.5W"
      ],
      [
        "Гаранция",
        "24 месеца гаранция"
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
    ]
  },
  {
    "name": "Redragon Fizz K617",
    "slug": "redragon-fizz-k617-k617-rgb-rd",
    "sku": "AT-RRP-K617-RGB_RD",
    "model": "K617-RGB_RD",
    "source": "https://laptop.bg/keyboards-redragon-K617RGB_RD_VZ",
    "category": "klaviaturi",
    "brand": "Redragon",
    "description": "Компактна механична клавиатура с 61 клавиша, линейни червени суичове и RGB подсветка.",
    "price": 23,
    "rrp": 35,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/428263/normal/K617RGB_RD_VZ.jpg",
      "https://laptop.bg/system/images/428264/normal/K617RGB_RD_VZ.jpg",
      "https://laptop.bg/system/images/428266/normal/K617RGB_RD_VZ.jpg",
      "https://laptop.bg/system/images/428265/normal/K617RGB_RD_VZ.jpg",
      "https://laptop.bg/system/images/428267/normal/K617RGB_RD_VZ.jpg"
    ],
    "specs": [
      [
        "Цвят",
        "Черен"
      ],
      [
        "Тип",
        "Механична"
      ],
      [
        "Тип суич",
        "Линеен"
      ],
      [
        "Свързаност",
        "С кабел"
      ],
      [
        "Формат",
        "Компактна, 61 клавиша"
      ],
      [
        "Вид бутони",
        "Стандартни"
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
      ],
      [
        "Клавиши",
        "61, N-key rollover"
      ],
      [
        "Суичове",
        "Redragon Red, 50 млн. натискания, включени резервни суичове"
      ],
      [
        "Осветление",
        "RGB, 11 режима с регулируема яркост"
      ],
      [
        "Windows клавиш",
        "С възможност за блокиране"
      ],
      [
        "Капачки",
        "Двукомпонентно формоване"
      ],
      [
        "Кабел",
        "Подвижен USB-C"
      ],
      [
        "Размери",
        "296 × 105 × 34 мм"
      ],
      [
        "Тегло",
        "412 г"
      ]
    ]
  },
  {
    "name": "Redragon K1ng Lite 1K M916-LIT-1K",
    "slug": "redragon-k1ng-lite-1k-m916-lit-1k",
    "sku": "AT-RRP-M916-LIT-1K",
    "model": "M916-LIT-1K",
    "source": "https://laptop.bg/mice-redragon-M916LIT1K_VZ",
    "category": "mishki",
    "brand": "Redragon",
    "description": "Мишка с оптичен сензор, тегло 49 г и три начина на свързване.",
    "price": 14,
    "rrp": 19,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/557091/normal/M916LIT1K_VZ.jpg",
      "https://laptop.bg/system/images/557092/normal/M916LIT1K_VZ.jpg",
      "https://laptop.bg/system/images/557094/normal/M916LIT1K_VZ.jpg",
      "https://laptop.bg/system/images/557095/normal/M916LIT1K_VZ.jpg",
      "https://laptop.bg/system/images/557093/normal/M916LIT1K_VZ.jpg"
    ],
    "specs": [
      [
        "Цвят",
        "Черна"
      ],
      [
        "Тип сензор",
        "Оптичен"
      ],
      [
        "Свързаност",
        "Безжична+Bluetooth"
      ],
      [
        "Чувствителност [dpi]",
        "8000"
      ],
      [
        "Тегло [Грама]",
        "49"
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
        "PixArt 3313"
      ],
      [
        "Честота на опресняване",
        "1000 Hz"
      ],
      [
        "Бутони",
        "5 програмируеми"
      ],
      [
        "Материал",
        "Пластмаса"
      ],
      [
        "Размери",
        "121 × 64 × 38 мм"
      ],
      [
        "Кабел",
        "1,8 м"
      ],
      [
        "Интерфейси",
        "USB-C, Bluetooth, 2,4 GHz"
      ],
      [
        "Батерия",
        "400 mAh"
      ],
      [
        "Микропревключватели",
        "Huano Blue"
      ],
      [
        "Крачета",
        "Тефлонови"
      ]
    ]
  },
  {
    "name": "Genesis Neon 613 G2, бели",
    "slug": "genesis-neon-613-g2-nsg-2308",
    "sku": "AT-RRP-NSG-2308",
    "model": "NSG-2308",
    "source": "https://laptop.bg/headphones-genesis-Neon_613_G2-NSG2308",
    "category": "slushalki",
    "brand": "Genesis",
    "description": "Геймърски слушалки с 40 мм говорители, микрофон и многоцветна подсветка.",
    "price": 22,
    "rrp": 29,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/529938/normal/NSG2308.png",
      "https://laptop.bg/system/images/529939/normal/NSG2308.png",
      "https://laptop.bg/system/images/529933/normal/NSG2308.jpg",
      "https://laptop.bg/system/images/529934/normal/NSG2308.jpg",
      "https://laptop.bg/system/images/529935/normal/NSG2308.jpg"
    ],
    "specs": [
      [
        "Серия",
        "Neon 613 G2"
      ],
      [
        "Тип",
        "Over-Ear (пълноразмерни)"
      ],
      [
        "Цвят",
        "Бели"
      ],
      [
        "Вид свързване",
        "Жак 3.5mm"
      ],
      [
        "Гаранция",
        "24 месеца"
      ],
      [
        "Честотен обхват",
        "20 - 20000 Hz"
      ],
      [
        "Импеданс (ОМ)",
        "32"
      ],
      [
        "Драйвъри",
        "40 мм"
      ],
      [
        "Допълнителни функции",
        "Управление на микрофона и многоцветната подсветка"
      ],
      [
        "Честотен обхват на микрофона",
        "10 - 10000 Hz"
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
        "PC"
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
    ]
  },
  {
    "name": "Acer Extensa 15 (EX215-57)",
    "slug": "acer-extensa-15-ex215-57-nx-ejbex-001",
    "sku": "AT-RRP-NX.EJBEX.001",
    "model": "NX.EJBEX.001",
    "source": "https://laptop.bg/laptops-acer-Extensa_15_EX215_57-acer_extensa_15_ex21557_NXEJBEX001",
    "category": "laptopi",
    "brand": "Acer",
    "description": "Core i5-13420H · 16 GB DDR5 · 512 GB NVMe SSD",
    "price": 599,
    "rrp": 699,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/620179/normal/acer_extensa_15_ex21557_NXEJBEX001.png",
      "https://laptop.bg/system/images/511402/normal/acer_extensa_15_ex21557_NXEJBEX001.png",
      "https://laptop.bg/system/images/511403/normal/acer_extensa_15_ex21557_NXEJBEX001.png",
      "https://laptop.bg/system/images/511414/normal/acer_extensa_15_ex21557_NXEJBEX001.png",
      "https://laptop.bg/system/images/511399/normal/acer_extensa_15_ex21557_NXEJBEX001.png"
    ],
    "specs": [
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
        "Сребрист"
      ],
      [
        "Серия",
        "Extensa 15 EX215-57"
      ],
      [
        "Процесор",
        "Intel Core i5-13420H (8-ядрен, 12-нишков, до 4.60GHz, 12MB Кеш)"
      ],
      [
        "Оперативна памет",
        "16GB (1x 16384MB) - DDR5, 4800MHz"
      ],
      [
        "Видео карта",
        "Intel UHD Graphics (споделена памет)"
      ],
      [
        "Памет",
        "512GB SSD NVMe"
      ],
      [
        "Екран",
        "15.6-инчов (39.62 см.) - 1920x1080 (Full HD), IPS матов"
      ],
      [
        "Оптично устройство",
        "Без оптично устройство"
      ],
      [
        "USB type-c",
        "2x USB Type-C"
      ],
      [
        "USB type-a",
        "2x USB 3.0"
      ],
      [
        "HDMI",
        "HDMI 2.1"
      ],
      [
        "Клавиатура",
        "БДС кирилизация"
      ],
      [
        "Свързаност",
        "Wi-Fi 802.11ax, Bluetooth 5.2"
      ],
      [
        "Батерия",
        "3-клетъчна"
      ],
      [
        "Тегло",
        "1.80 кг."
      ],
      [
        "Операционна система",
        "Без операционна система"
      ],
      [
        "Антивирусна",
        "Без допълнителна антивирусна"
      ],
      [
        "USB хъб",
        "Без usb хъб"
      ],
      [
        "Гаранция",
        "24 месеца гаранция"
      ],
      [
        "Офис програма",
        "Без офис програма"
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
        "Да"
      ],
      [
        "Четец за пръстови отпечатъци",
        "Не"
      ],
      [
        "Подсветка на клавиатурата",
        "Не"
      ]
    ]
  },
  {
    "name": "AOC 24B31H",
    "slug": "aoc-24b31h",
    "sku": "AT-RRP-24B31H",
    "model": "24B31H",
    "source": "https://laptop.bg/displays-aoc-aoc_24b31h",
    "category": "monitori",
    "brand": "AOC",
    "description": "23,8″ IPS екран с Full HD резолюция, 120 Hz и Adaptive Sync.",
    "price": 69,
    "rrp": 75,
    "warranty": 36,
    "images": [
      "https://laptop.bg/system/images/524005/normal/aoc_24b31h.png",
      "https://laptop.bg/system/images/524008/normal/aoc_24b31h.png",
      "https://laptop.bg/system/images/524007/normal/aoc_24b31h.png",
      "https://laptop.bg/system/images/524004/normal/aoc_24b31h.png",
      "https://laptop.bg/system/images/524010/normal/aoc_24b31h.png"
    ],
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
        "120Hz"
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
        "300cd/m²"
      ],
      [
        "Вградени технологии",
        "Adaptive Sync"
      ],
      [
        "Контрастно съотношение",
        "1 500:1 (Статичен), 20 000 000:1 (Динамичен)"
      ],
      [
        "Време за реакция",
        "4ms (GTG), 1ms ( MPRT)"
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
        "-5° до 25°"
      ],
      [
        "Vesa монтаж за стена",
        "100 x 100 мм"
      ],
      [
        "Размер (със стойка)",
        "542.4 x 410 x 185.9 мм"
      ],
      [
        "Цвят на корпуса",
        "Черен"
      ],
      [
        "HDMI портове",
        "1x HDMI 1.4"
      ],
      [
        "Vga портове",
        "1x VGA"
      ],
      [
        "Консумация на енергия",
        "18W"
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
    ]
  },
  {
    "name": "Logitech M190, синя",
    "slug": "logitech-m190-910-005907",
    "sku": "AT-RRP-910-005907",
    "model": "910-005907",
    "source": "https://laptop.bg/mice-logitech-910005907",
    "category": "mishki",
    "brand": "Logitech",
    "description": "Безжична оптична мишка с три бутона и USB наноприемник.",
    "price": 12,
    "rrp": 15,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/263319/normal/910005907.jpg",
      "https://laptop.bg/system/images/263320/normal/910005907.jpg",
      "https://laptop.bg/system/images/263321/normal/910005907.jpg",
      "https://laptop.bg/system/images/263322/normal/910005907.jpg",
      "https://laptop.bg/system/images/263323/normal/910005907.jpg"
    ],
    "specs": [
      [
        "Цвят",
        "Синя"
      ],
      [
        "Тип сензор",
        "Оптичен"
      ],
      [
        "Свързаност",
        "Безжична"
      ],
      [
        "Чувствителност [dpi]",
        "1000"
      ],
      [
        "Тегло [Грама]",
        "90"
      ],
      [
        "Гаранция",
        "24 месеца гаранция"
      ],
      [
        "Програмируеми бутони",
        "Не"
      ],
      [
        "Подсветка",
        "Не"
      ],
      [
        "Бутони",
        "3"
      ],
      [
        "Обхват",
        "До 10 м"
      ],
      [
        "Батерия",
        "До 18 месеца"
      ],
      [
        "Приемник",
        "Logitech Nano"
      ],
      [
        "Колело",
        "Прецизно превъртане"
      ]
    ]
  },
  {
    "name": "Dell KB216, БДС, черна",
    "slug": "dell-kb216-580-adho",
    "sku": "AT-RRP-580-ADHO",
    "model": "580-ADHO",
    "source": "https://laptop.bg/keyboards-dell-580ADHO",
    "category": "klaviaturi",
    "brand": "Dell",
    "description": "Пълноразмерна USB клавиатура с български надписи и мултимедийни клавиши.",
    "price": 16,
    "rrp": 25,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/319443/normal/580ADHO.jpg",
      "https://laptop.bg/system/images/319442/normal/580ADHO.jpg",
      "https://laptop.bg/system/images/319444/normal/580ADHO.jpg"
    ],
    "specs": [
      [
        "Цвят",
        "Черен"
      ],
      [
        "Тип",
        "Мембранна"
      ],
      [
        "Свързаност",
        "С кабел"
      ],
      [
        "Формат",
        "Пълноразмерна"
      ],
      [
        "Вид бутони",
        "Стандартни"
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
        "Да"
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
        "Да"
      ],
      [
        "Подредба",
        "QWERTY / БДС, нископрофилни клавиши Chiclet"
      ],
      [
        "Интерфейс",
        "USB"
      ]
    ]
  },
  {
    "name": "Logitech H111",
    "slug": "logitech-h111-981-000593",
    "sku": "AT-RRP-981-000593",
    "model": "981-000593",
    "source": "https://laptop.bg/headphones-logitech-H111-981000593",
    "category": "slushalki",
    "brand": "Logitech",
    "description": "Стереослушалки с регулируема лента, микрофон и 3,5 мм жак.",
    "price": 19,
    "rrp": 25,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/218516/normal/981000593.jpg",
      "https://laptop.bg/system/images/218517/normal/981000593.jpg",
      "https://laptop.bg/system/images/218518/normal/981000593.jpg",
      "https://laptop.bg/system/images/218519/normal/981000593.jpg",
      "https://laptop.bg/system/images/218520/normal/981000593.jpg"
    ],
    "specs": [
      [
        "Серия",
        "H111"
      ],
      [
        "Тип",
        "On-Ear (стандартни)"
      ],
      [
        "Цвят",
        "Сиви"
      ],
      [
        "Вид свързване",
        "Жак 3.5mm"
      ],
      [
        "Гаранция",
        "24 месеца"
      ],
      [
        "Честотен обхват",
        "20 Hz - 20 kHz"
      ],
      [
        "Импеданс (ОМ)",
        "32"
      ],
      [
        "Честотен обхват на микрофона",
        "100 Hz - 16 KHz"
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
        "Windows, macOS, ChromeOS"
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
        "Да, фиксиран кабел"
      ]
    ]
  },
  {
    "name": "Lenovo IdeaPad Slim 3 15″ Gen 10",
    "slug": "lenovo-ideapad-slim-3-15-gen-10-83k100srrm",
    "sku": "AT-RRP-83K100SRRM",
    "model": "83K100SRRM",
    "source": "https://laptop.bg/laptops-lenovo-IdeaPad_Slim_3_15_Gen_10-83K100SRRM",
    "category": "laptopi",
    "brand": "Lenovo",
    "description": "Core i5-13420H · 16 GB DDR5 в два модула · 512 GB NVMe SSD",
    "price": 619,
    "rrp": 629,
    "warranty": 24,
    "images": [
      "https://laptop.bg/system/images/590556/normal/83K100SRRM.png",
      "https://laptop.bg/system/images/590554/normal/83K100SRRM.png",
      "https://laptop.bg/system/images/590555/normal/83K100SRRM.png",
      "https://laptop.bg/system/images/590553/normal/83K100SRRM.png",
      "https://laptop.bg/system/images/590552/normal/83K100SRRM.png"
    ],
    "specs": [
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
        "Сив"
      ],
      [
        "Серия",
        "IdeaPad Slim 3 15 Gen 10"
      ],
      [
        "Процесор",
        "Intel Core i5-13420H (8-ядрен, 12-нишков, до 4.60GHz, 12MB Кеш)"
      ],
      [
        "Оперативна памет",
        "16GB (2x 8192MB) - DDR5, 4800MHz"
      ],
      [
        "Видео карта",
        "Intel UHD Graphics (споделена памет)"
      ],
      [
        "Памет",
        "512GB SSD NVMe"
      ],
      [
        "Екран",
        "15.3-инчов (38.86 см.) - 1920x1200 (WUXGA), IPS матов"
      ],
      [
        "Оптично устройство",
        "Без оптично устройство"
      ],
      [
        "USB type-c",
        "1x USB Type-C (с DisplayPort 1.2)"
      ],
      [
        "USB type-a",
        "2x USB 3.0"
      ],
      [
        "HDMI",
        "HDMI 1.4"
      ],
      [
        "Клавиатура",
        "БДС кирилизация"
      ],
      [
        "Свързаност",
        "Wi-Fi 802.11ax, Bluetooth 5.2"
      ],
      [
        "Батерия",
        "50Wh"
      ],
      [
        "Тегло",
        "1.59 кг."
      ],
      [
        "Операционна система",
        "Без операционна система"
      ],
      [
        "Антивирусна",
        "Без допълнителна антивирусна"
      ],
      [
        "USB хъб",
        "Без usb хъб"
      ],
      [
        "Гаранция",
        "24 месеца международна гаранция"
      ],
      [
        "Офис програма",
        "Без офис програма"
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
        "Не"
      ],
      [
        "Подсветка на клавиатурата",
        "Не"
      ]
    ]
  }
]
$catalog$::jsonb) loop
    select id into strict category_key from public.categories where slug=item->>'category' and is_active;
    select id into brand_key from public.brands where lower(name)=lower(item->>'brand');
    if brand_key is null then
      insert into public.brands(name,slug) values(item->>'brand',lower(item->>'brand')) returning id into brand_key;
    end if;
    insert into public.products(sku,slug,name,model,description,brand_id,category_id,price,old_price,stock,warranty_months,is_active)
    values(item->>'sku',item->>'slug',item->>'name',item->>'model',item->>'description',brand_key,category_key,
           (item->>'price')::numeric,(item->>'rrp')::numeric,5,(item->>'warranty')::int,true)
    on conflict(sku) do nothing returning id into product_key;
    if product_key is null then
      if not exists (select 1 from public.products where sku=item->>'sku' and slug=item->>'slug') then
        raise exception 'Unexpected SKU conflict: %',item->>'sku';
      end if;
      continue;
    end if;
    insert into public.product_specs(product_id,name,value,sort_order)
    select product_key,s->>0,s->>1,n from jsonb_array_elements(item->'specs') with ordinality as list(s,n);
    insert into public.product_images(product_id,url,is_main,sort_order)
    select product_key,url,n=1,n from jsonb_array_elements_text(item->'images') with ordinality as list(url,n);
  end loop;
end
$import$;
