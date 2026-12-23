-- Opt-in AllTech demo catalog. All prices are EUR snapshots from the source URLs.
-- Demo inventory: five units per SKU. Existing rows are never overwritten.
-- CPU budgets are estimates for sizing. Case limits assume air cooling.
-- https://www.msi.com/Motherboard/PRO-B550M-P/Specification
-- https://www.asrock.com/mb/overview.asp?Model=B650M-HDV%2FM.2
-- https://www.msi.com/Motherboard/B760-GAMING-PLUS-WIFI/Specification
-- https://seasonic.com/core-bc/
-- https://www.deepcool.com/products/Cases/CH360-DIGITAL-WH-M-ATX-Airflow-Case-With-Status-Screen/2023/17716.shtml
-- https://www.deepcool.com/products/PowerSupplyUnits/powersupplyunits/PL750D-ATX3.0-Direct-Power-Supply/2023/17602.shtml
-- https://storage-asset.msi.com/datasheet/vga/us/GeForce-RTX-5060-Ti-8G-GAMING-OC.pdf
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
    "name": "AMD Ryzen 5 5600X - Tray",
    "slug": "amd-ryzen-5-5600x-tray",
    "sku": "AT-PC-RYZEN-5-5600X-Tray",
    "model": "RYZEN-5-5600X-Tray",
    "category": "procesori",
    "brand": "AMD",
    "price": 139,
    "warranty": 36,
    "source": "https://desktop.bg/desktop_cpus-amd-Ryzen_5-amd_ryzen_5_5600x_tray",
    "images": [
      "https://desktop.bg/system/images/594508/normal/amd_ryzen_5_5600x_tray.png"
    ],
    "specs": [
      ["Сокет", "AM4"],
      ["Ядра", "6"],
      ["Нишки", "12"],
      ["Честота", "3,7 – 4,6 GHz"],
      ["Вградено видео", "Не"],
      ["Бюджет за CPU", "88 W"],
      ["Кеш", "L1 - 6 x 64KB; L2 - 3MB; L3 - 32MB"]
    ],
    "description": "Сокет – AM4 · Ядра – 6 · Нишки – 12 · Честота – 3,7 – 4,6 GHz"
  },
  {
    "name": "AMD Ryzen 5 7600X",
    "slug": "amd-ryzen-5-7600x",
    "sku": "AT-PC-100-100000593WOF",
    "model": "100-100000593WOF",
    "category": "procesori",
    "brand": "AMD",
    "price": 199,
    "warranty": 36,
    "source": "https://desktop.bg/desktop_cpus-amd-Ryzen_5-amd_ryzen_5_7600x",
    "images": [
      "https://desktop.bg/system/images/360346/normal/amd_ryzen_5_7600x.png"
    ],
    "specs": [
      ["Сокет", "AM5"],
      ["Ядра", "6"],
      ["Нишки", "12"],
      ["Честота", "4,7 – 5,3 GHz"],
      ["Вградено видео", "Да"],
      ["Бюджет за CPU", "142 W"],
      ["Кеш", "L2 - 6MB; L3 - 32MB"]
    ],
    "description": "Сокет – AM5 · Ядра – 6 · Нишки – 12 · Честота – 4,7 – 5,3 GHz"
  },
  {
    "name": "Intel Core i5-14400F Tray",
    "slug": "intel-core-i5-14400f-tray",
    "sku": "AT-PC-CM8071504821113",
    "model": "CM8071504821113",
    "category": "procesori",
    "brand": "Intel",
    "price": 149,
    "warranty": 36,
    "source": "https://desktop.bg/desktop_cpus-intel-Core_i5_-intel_core_i514400f_tray",
    "images": [
      "https://desktop.bg/system/images/560802/normal/intel_core_i514400f_tray.png"
    ],
    "specs": [
      ["Сокет", "LGA 1700"],
      ["Ядра", "10"],
      ["Нишки", "16"],
      ["Честота", "1,8 – 4,7 GHz"],
      ["Вградено видео", "Не"],
      ["Бюджет за CPU", "148 W"],
      ["Кеш", "20 MB SmartCache"]
    ],
    "description": "Сокет – LGA 1700 · Ядра – 10 · Нишки – 16 · Честота – 1,8 – 4,7 GHz"
  },
  {
    "name": "MSI PRO B550M-P Gen 4",
    "slug": "msi-pro-b550m-p-gen-4",
    "sku": "AT-PC-MSI PRO B550M-P",
    "model": "MSI PRO B550M-P",
    "category": "dunni-platki",
    "brand": "MSI",
    "price": 95,
    "warranty": 36,
    "source": "https://desktop.bg/motherboards-msi-MSI_B550-msi_pro_b550mp_gen_4",
    "images": [
      "https://desktop.bg/system/images/606162/normal/msi_pro_b550mp_gen_4.png",
      "https://desktop.bg/system/images/606163/normal/msi_pro_b550mp_gen_4.png",
      "https://desktop.bg/system/images/606164/normal/msi_pro_b550mp_gen_4.png"
    ],
    "specs": [
      ["Сокет", "AM4"],
      ["Чипсет", "AMD B550"],
      ["Тип RAM", "DDR4"],
      ["Формат", "Micro-ATX"],
      ["RAM слотове", "4"],
      ["SSD слот", "M.2 2280 NVMe"],
      ["Wi-Fi", "Не"],
      ["Bluetooth", "Не"],
      ["HDMI", "Да"],
      ["DisplayPort", "Не"],
      ["Мрежов контролер", "1x Realtek RTL8111H 1Gbps LAN controller"]
    ],
    "description": "Сокет – AM4 · Чипсет – AMD B550 · Тип RAM – DDR4 · Формат – Micro-ATX"
  },
  {
    "name": "ASROCK B650M-HDV/M.2",
    "slug": "asrock-b650m-hdv-m-2",
    "sku": "AT-PC-B650M-HDV/M.2",
    "model": "B650M-HDV/M.2",
    "category": "dunni-platki",
    "brand": "ASRock",
    "price": 105,
    "warranty": 36,
    "source": "https://desktop.bg/motherboards-asrock-ASRock_B650-asrock_b650mhdvm2",
    "images": [
      "https://desktop.bg/system/images/432641/normal/asrock_b650m_hm2.png",
      "https://desktop.bg/system/images/432642/normal/asrock_b650m_hm2.png",
      "https://desktop.bg/system/images/432643/normal/asrock_b650m_hm2.png"
    ],
    "specs": [
      ["Сокет", "AM5"],
      ["Чипсет", "AMD B650"],
      ["Тип RAM", "DDR5"],
      ["Формат", "Micro-ATX"],
      ["RAM слотове", "2"],
      ["SSD слот", "M.2 2280 NVMe"],
      ["Wi-Fi", "Не"],
      ["Bluetooth", "Не"],
      ["HDMI", "Да"],
      ["DisplayPort", "Да"],
      ["Мрежов контролер", "Dragon RTL8125BG,2.5 Gigabit LAN 10/100/1000/2500 Mb/s,"]
    ],
    "description": "Сокет – AM5 · Чипсет – AMD B650 · Тип RAM – DDR5 · Формат – Micro-ATX"
  },
  {
    "name": "MSI B760 GAMING PLUS WIFI",
    "slug": "msi-b760-gaming-plus-wifi",
    "sku": "AT-PC-MSI_B760_GAMING_PLUS_WIFI",
    "model": "MSI_B760_GAMING_PLUS_WIFI",
    "category": "dunni-platki",
    "brand": "MSI",
    "price": 105,
    "warranty": 36,
    "source": "https://desktop.bg/motherboards-msi-MSI_B760-msi_b760_gaming_plus_wifi",
    "images": [
      "https://desktop.bg/system/images/402686/normal/msi_b760_gaming_plus_wifi.png",
      "https://desktop.bg/system/images/402684/normal/msi_b760_gaming_plus_wifi.png",
      "https://desktop.bg/system/images/402683/normal/msi_b760_gaming_plus_wifi.png"
    ],
    "specs": [
      ["Сокет", "LGA 1700"],
      ["Чипсет", "Intel B760"],
      ["Тип RAM", "DDR5"],
      ["Формат", "ATX"],
      ["RAM слотове", "4"],
      ["SSD слот", "M.2 2280 NVMe"],
      ["Wi-Fi", "Да"],
      ["Bluetooth", "Да"],
      ["HDMI", "Да"],
      ["DisplayPort", "Да"],
      ["Мрежов контролер", "Realtek RTL8125BG 2.5G LAN"]
    ],
    "description": "Сокет – LGA 1700 · Чипсет – Intel B760 · Тип RAM – DDR5 · Формат – ATX"
  },
  {
    "name": "Kingston FURY Beast 16 GB DDR4-3200 RGB",
    "slug": "kingston-fury-beast-16-gb-ddr4-3200-rgb",
    "sku": "AT-PC-KF432C16BB2AK2-16",
    "model": "KF432C16BB2AK2-16",
    "category": "ram-pamet",
    "brand": "Kingston",
    "price": 249,
    "warranty": 99,
    "source": "https://desktop.bg/desktop_rams-kingston-16gb_2x8gb_ddr4_3200mts_kingston_fury_beast_black_rgb",
    "images": [
      "https://desktop.bg/system/images/426907/normal/16gb_2x8gb_ddr4_3200mts_kingston_fury_beast_black_rgb.jpg",
      "https://desktop.bg/system/images/426905/normal/16gb_2x8gb_ddr4_3200mts_kingston_fury_beast_black_rgb.jpg",
      "https://desktop.bg/system/images/426906/normal/16gb_2x8gb_ddr4_3200mts_kingston_fury_beast_black_rgb.jpg"
    ],
    "specs": [
      ["Тип RAM", "DDR4"],
      ["Капацитет", "16 GB"],
      ["Скорост", "3200 MT/s"],
      ["Латентност", "CL16"],
      ["Модули", "2"],
      ["Формат", "DIMM"],
      ["Радиатор", "Да"],
      ["Подсветка", "Да"]
    ],
    "description": "Тип RAM – DDR4 · Капацитет – 16 GB · Скорост – 3200 MT/s · Латентност – CL16"
  },
  {
    "name": "Kingston FURY Beast 32 GB DDR4-3200",
    "slug": "kingston-fury-beast-32-gb-ddr4-3200",
    "sku": "AT-PC-KF432C16BBK2/32",
    "model": "KF432C16BBK2/32",
    "category": "ram-pamet",
    "brand": "Kingston",
    "price": 489,
    "warranty": 0,
    "source": "https://desktop.bg/desktop_rams-kingston-32gb_2x16gb_ddr4_3200_mts_kingston_fury_beast",
    "images": [
      "https://desktop.bg/system/images/377098/normal/32gb_2x_16gb_ddr4_3200mhz_kingston_fury_beast_black.jpg",
      "https://desktop.bg/system/images/377097/normal/32gb_2x_16gb_ddr4_3200mhz_kingston_fury_beast_black.jpg"
    ],
    "specs": [
      ["Тип RAM", "DDR4"],
      ["Капацитет", "32 GB"],
      ["Скорост", "3200 MT/s"],
      ["Латентност", "CL16"],
      ["Модули", "2"],
      ["Формат", "DIMM"],
      ["Радиатор", "Да"],
      ["Подсветка", "Не"],
      ["Гаранция", "Доживотна според доставчика"]
    ],
    "description": "Тип RAM – DDR4 · Капацитет – 32 GB · Скорост – 3200 MT/s · Латентност – CL16"
  },
  {
    "name": "Kingston FURY Beast 16 GB DDR5-6000",
    "slug": "kingston-fury-beast-16-gb-ddr5-6000",
    "sku": "AT-PC-KF560C30BBEK2-16",
    "model": "KF560C30BBEK2-16",
    "category": "ram-pamet",
    "brand": "Kingston",
    "price": 439,
    "warranty": 0,
    "source": "https://desktop.bg/desktop_rams-kingston-16gb_2x8gb_ddr5_6000_mts_kingston_fury_beast_black",
    "images": [
      "https://desktop.bg/system/images/549759/normal/16gb_2x8gb_ddr5_6000_mts_kingston_fury_beast_black.jpg",
      "https://desktop.bg/system/images/549761/normal/16gb_2x8gb_ddr5_6000_mts_kingston_fury_beast_black.jpg",
      "https://desktop.bg/system/images/549760/normal/16gb_2x8gb_ddr5_6000_mts_kingston_fury_beast_black.jpg"
    ],
    "specs": [
      ["Тип RAM", "DDR5"],
      ["Капацитет", "16 GB"],
      ["Скорост", "6000 MT/s"],
      ["Латентност", "CL30"],
      ["Модули", "2"],
      ["Формат", "DIMM"],
      ["Радиатор", "Да"],
      ["Подсветка", "Не"],
      ["Гаранция", "Доживотна според доставчика"]
    ],
    "description": "Тип RAM – DDR5 · Капацитет – 16 GB · Скорост – 6000 MT/s · Латентност – CL30"
  },
  {
    "name": "Kingston FURY Beast 32 GB DDR5-5200",
    "slug": "kingston-fury-beast-32-gb-ddr5-5200",
    "sku": "AT-PC-KF552C40BBK2-32",
    "model": "KF552C40BBK2-32",
    "category": "ram-pamet",
    "brand": "Kingston",
    "price": 699,
    "warranty": 0,
    "source": "https://desktop.bg/desktop_rams-kingston-32gb_2x16gb_ddr5_5200_mts_kingston_fury_beast",
    "images": [
      "https://desktop.bg/system/images/339108/normal/32gb_2x16gb_ddr5_5200mhz_kingston_fury_beast.jpg",
      "https://desktop.bg/system/images/339107/normal/32gb_2x16gb_ddr5_5200mhz_kingston_fury_beast.jpg",
      "https://desktop.bg/system/images/339106/normal/32gb_2x16gb_ddr5_5200mhz_kingston_fury_beast.png"
    ],
    "specs": [
      ["Тип RAM", "DDR5"],
      ["Капацитет", "32 GB"],
      ["Скорост", "5200 MT/s"],
      ["Латентност", "CL40"],
      ["Модули", "2"],
      ["Формат", "DIMM"],
      ["Радиатор", "Да"],
      ["Подсветка", "Не"],
      ["Гаранция", "Доживотна според доставчика"]
    ],
    "description": "Тип RAM – DDR5 · Капацитет – 32 GB · Скорост – 5200 MT/s · Латентност – CL40"
  },
  {
    "name": "Kingston NV3 1TB",
    "slug": "kingston-nv3-1tb",
    "sku": "AT-PC-SNV3S/1000G",
    "model": "SNV3S/1000G",
    "category": "ssd-diskove",
    "brand": "Kingston",
    "price": 159,
    "warranty": 60,
    "source": "https://desktop.bg/ssd_drives-kingston-1tb_kingston_nv3",
    "images": [
      "https://desktop.bg/system/images/475919/normal/1tb_kingston_nv3.jpg",
      "https://desktop.bg/system/images/475920/normal/1tb_kingston_nv3.jpg",
      "https://desktop.bg/system/images/475921/normal/1tb_kingston_nv3.jpg"
    ],
    "specs": [
      ["Капацитет", "1TB"],
      ["Формат", "M.2 2280 NVMe"],
      ["Интерфейс", "PCIe 4.0"],
      ["Четене", "6000 MB/s"],
      ["Запис", "4000 MB/s"]
    ],
    "description": "Капацитет – 1TB · Формат – M.2 2280 NVMe · Интерфейс – PCIe 4.0 · Четене – 6000 MB/s"
  },
  {
    "name": "Kingston NV3 2TB",
    "slug": "kingston-nv3-2tb",
    "sku": "AT-PC-SNV3S/2000G",
    "model": "SNV3S/2000G",
    "category": "ssd-diskove",
    "brand": "Kingston",
    "price": 299,
    "warranty": 60,
    "source": "https://desktop.bg/ssd_drives-kingston-2tb_kingston_nv3",
    "images": [
      "https://desktop.bg/system/images/475922/normal/2tb_kingston_nv3.jpg",
      "https://desktop.bg/system/images/475923/normal/2tb_kingston_nv3.jpg",
      "https://desktop.bg/system/images/475924/normal/2tb_kingston_nv3.jpg"
    ],
    "specs": [
      ["Капацитет", "2TB"],
      ["Формат", "M.2 2280 NVMe"],
      ["Интерфейс", "PCIe 4.0"],
      ["Четене", "6000 MB/s"],
      ["Запис", "5000 MB/s"]
    ],
    "description": "Капацитет – 2TB · Формат – M.2 2280 NVMe · Интерфейс – PCIe 4.0 · Четене – 6000 MB/s"
  },
  {
    "name": "MSI GeForce RTX 3050 Ventus 2X XS 8G OC",
    "slug": "msi-geforce-rtx-3050-ventus-2x-xs-8g-oc",
    "sku": "AT-PC-RTX_3050_VENTUS_2X_XS_8G_OC",
    "model": "RTX_3050_VENTUS_2X_XS_8G_OC",
    "category": "video-karti",
    "brand": "MSI",
    "price": 409,
    "warranty": 36,
    "source": "https://desktop.bg/desktop_video_cards-nvidia-GeForce_RTX_3050-msi_geforce_rtx_3050_ventus_2x_xs_8g_oc",
    "images": [
      "https://desktop.bg/system/images/424485/normal/msi_geforce_rtx_3050_ventus_2x_xs_8g_oc.png",
      "https://desktop.bg/system/images/424486/normal/msi_geforce_rtx_3050_ventus_2x_xs_8g_oc.png",
      "https://desktop.bg/system/images/424487/normal/msi_geforce_rtx_3050_ventus_2x_xs_8g_oc.png"
    ],
    "specs": [
      ["Графичен процесор", "GeForce RTX 3050"],
      ["Видеопамет", "8 GB GDDR6"],
      ["Шина", "128-bit"],
      ["Консумация", "115 W"],
      ["Препоръчано захранване", "500 W"],
      ["Захранващ конектор", "6-pin"],
      ["Дължина", "205 мм"],
      ["HDMI", "Да"],
      ["DisplayPort", "Да"]
    ],
    "description": "Графичен процесор – GeForce RTX 3050 · Видеопамет – 8 GB GDDR6 · Шина – 128-bit · Консумация – 115 W"
  },
  {
    "name": "MSI GeForce RTX 5060 8G VENTUS 2X OC V1",
    "slug": "msi-geforce-rtx-5060-8g-ventus-2x-oc-v1",
    "sku": "AT-PC-G5060-8V2CV1",
    "model": "G5060-8V2CV1",
    "category": "video-karti",
    "brand": "MSI",
    "price": 545,
    "warranty": 36,
    "source": "https://desktop.bg/desktop_video_cards-nvidia-GeForce_RTX_5060-msi_geforce_rtx_5060_8g_ventus_2x_oc_v1",
    "images": [
      "https://desktop.bg/system/images/611494/normal/msi_geforce_rtx_5060_8g_ventus_2x_oc_v1.png",
      "https://desktop.bg/system/images/611493/normal/msi_geforce_rtx_5060_8g_ventus_2x_oc_v1.png",
      "https://desktop.bg/system/images/611492/normal/msi_geforce_rtx_5060_8g_ventus_2x_oc_v1.png"
    ],
    "specs": [
      ["Графичен процесор", "GeForce RTX 5060"],
      ["Видеопамет", "8 GB GDDR7"],
      ["Шина", "128-bit"],
      ["Консумация", "145 W"],
      ["Препоръчано захранване", "550 W"],
      ["Захранващ конектор", "8-pin"],
      ["Дължина", "197 мм"],
      ["HDMI", "Да"],
      ["DisplayPort", "Да"]
    ],
    "description": "Графичен процесор – GeForce RTX 5060 · Видеопамет – 8 GB GDDR7 · Шина – 128-bit · Консумация – 145 W"
  },
  {
    "name": "MSI GeForce RTX 5060 Ti 8G GAMING OC",
    "slug": "msi-geforce-rtx-5060-ti-8g-gaming-oc",
    "sku": "AT-PC-G506T-8GC",
    "model": "G506T-8GC",
    "category": "video-karti",
    "brand": "MSI",
    "price": 659,
    "warranty": 36,
    "source": "https://desktop.bg/desktop_video_cards-nvidia-GeForce_RTX_5060_Ti-msi_geforce_rtx_5060_ti_8g_gaming_oc",
    "images": [
      "https://desktop.bg/system/images/520866/normal/msi_geforce_rtx_5060_ti_8g_gaming_oc.png",
      "https://desktop.bg/system/images/520868/normal/msi_geforce_rtx_5060_ti_8g_gaming_oc.png",
      "https://desktop.bg/system/images/520864/normal/msi_geforce_rtx_5060_ti_8g_gaming_oc.png"
    ],
    "specs": [
      ["Графичен процесор", "GeForce RTX 5060 Ti"],
      ["Видеопамет", "8 GB GDDR7"],
      ["Шина", "128-bit"],
      ["Консумация", "180 W"],
      ["Препоръчано захранване", "600 W"],
      ["Захранващ конектор", "16-pin"],
      ["Дължина", "247 мм"],
      ["HDMI", "Да"],
      ["DisplayPort", "Да"]
    ],
    "description": "Графичен процесор – GeForce RTX 5060 Ti · Видеопамет – 8 GB GDDR7 · Шина – 128-bit · Консумация – 180 W"
  },
  {
    "name": "GOLDEN FIELD ATX-500W BRZ",
    "slug": "golden-field-atx-500w-brz",
    "sku": "AT-PC-Bronze 500W",
    "model": "Bronze 500W",
    "category": "zahranvasti-blokove",
    "brand": "GoldenField",
    "price": 35,
    "warranty": 24,
    "source": "https://desktop.bg/desktop_power_supplies-goldenfield-golden_field_atx500w_brz",
    "images": [
      "https://desktop.bg/system/images/626996/normal/golden_field_atx500w_brz.png",
      "https://desktop.bg/system/images/626995/normal/golden_field_atx500w_brz.png",
      "https://desktop.bg/system/images/626997/normal/golden_field_atx500w_brz.png"
    ],
    "specs": [
      ["Мощност", "500 W"],
      ["Формат", "ATX"],
      ["Сертификат", "80 PLUS Bronze"],
      ["Дължина", "140 мм"],
      ["Конектори за видеокарта", "6-pin, 8-pin"],
      ["CPU конектори", "2 × 4+4 pin"]
    ],
    "description": "Мощност – 500 W · Формат – ATX · Сертификат – 80 PLUS Bronze · Дължина – 140 мм"
  },
  {
    "name": "Seasonic CORE BC-650 ATX 3.1",
    "slug": "seasonic-core-bc-650-atx-3-1",
    "sku": "AT-PC-SRP-CBC651-A5A51JF",
    "model": "SRP-CBC651-A5A51JF",
    "category": "zahranvasti-blokove",
    "brand": "Seasonic",
    "price": 49,
    "warranty": 60,
    "source": "https://desktop.bg/desktop_power_supplies-seasonic-seasonic_core_bc650_atx_31",
    "images": [
      "https://desktop.bg/system/images/564317/normal/seasonic_core_bc650_atx_31.png",
      "https://desktop.bg/system/images/564320/normal/seasonic_core_bc650_atx_31.png",
      "https://desktop.bg/system/images/564323/normal/seasonic_core_bc650_atx_31.png"
    ],
    "specs": [
      ["Мощност", "650 W"],
      ["Формат", "ATX"],
      ["Сертификат", "80 PLUS Bronze"],
      ["Дължина", "140 мм"],
      ["Конектори за видеокарта", "6-pin, 8-pin"],
      ["CPU конектори", "2 × 4+4 pin"]
    ],
    "description": "Мощност – 650 W · Формат – ATX · Сертификат – 80 PLUS Bronze · Дължина – 140 мм"
  },
  {
    "name": "DeepCool PL750D ATX 3.1",
    "slug": "deepcool-pl750d-atx-3-1",
    "sku": "AT-PC-R-PL750D-FC0B-EU",
    "model": "R-PL750D-FC0B-EU",
    "category": "zahranvasti-blokove",
    "brand": "DeepCool",
    "price": 75,
    "warranty": 60,
    "source": "https://desktop.bg/desktop_power_supplies-deepcool-deepcool_pl750d_atx_31",
    "images": [
      "https://desktop.bg/system/images/505213/normal/deepcool_pl750d_atx_30.png",
      "https://desktop.bg/system/images/505216/normal/deepcool_pl750d_atx_30.png",
      "https://desktop.bg/system/images/505214/normal/deepcool_pl750d_atx_30.png"
    ],
    "specs": [
      ["Мощност", "750 W"],
      ["Формат", "ATX"],
      ["Сертификат", "80 PLUS Bronze"],
      ["Дължина", "140 мм"],
      ["Конектори за видеокарта", "6-pin, 8-pin, 16-pin"],
      ["CPU конектори", "2 × 4+4 pin"]
    ],
    "description": "Мощност – 750 W · Формат – ATX · Сертификат – 80 PLUS Bronze · Дължина – 140 мм"
  },
  {
    "name": "ARCTIC Freezer 36",
    "slug": "arctic-freezer-36",
    "sku": "AT-PC-ACFRE00121A",
    "model": "ACFRE00121A",
    "category": "ohlazhdane",
    "brand": "Arctic",
    "price": 22,
    "warranty": 72,
    "source": "https://desktop.bg/desktop_coolers-arctic-arctic_freezer_36",
    "images": [
      "https://desktop.bg/system/images/452631/normal/arctic_freezer_36.png",
      "https://desktop.bg/system/images/452632/normal/arctic_freezer_36.png",
      "https://desktop.bg/system/images/452629/normal/arctic_freezer_36.png"
    ],
    "specs": [
      ["Тип охлаждане", "Въздушно"],
      ["Сокети", "AM4, AM5, LGA 1700, LGA 1851"],
      ["Височина", "159 мм"],
      ["Обороти", "200 – 1800 об./мин"],
      ["Вентилатор", "2 × 120 мм"]
    ],
    "description": "Тип охлаждане – Въздушно · Сокети – AM4, AM5, LGA 1700, LGA 1851 · Височина – 159 мм · Обороти – 200 – 1800 об./мин"
  },
  {
    "name": "DeepCool AG400 BK ARGB V2",
    "slug": "deepcool-ag400-bk-argb-v2",
    "sku": "AT-PC-R-AG400-BKAMMN-GJD",
    "model": "R-AG400-BKAMMN-GJD",
    "category": "ohlazhdane",
    "brand": "DeepCool",
    "price": 25,
    "warranty": 24,
    "source": "https://desktop.bg/desktop_coolers-deepcool-deepcool_ag400_bk_argb_v2",
    "images": [
      "https://desktop.bg/system/images/528261/normal/deepcool_ag400_black_argb_v2.jpg",
      "https://desktop.bg/system/images/528264/normal/deepcool_ag400_black_argb_v2.jpg",
      "https://desktop.bg/system/images/528260/normal/deepcool_ag400_black_argb_v2.jpg"
    ],
    "specs": [
      ["Тип охлаждане", "Въздушно"],
      ["Сокети", "AM4, AM5, LGA 1700, LGA 1851"],
      ["Височина", "154 мм"],
      ["Обороти", "500 – 2100 об./мин"],
      ["Вентилатор", "1 × 120 мм"]
    ],
    "description": "Тип охлаждане – Въздушно · Сокети – AM4, AM5, LGA 1700, LGA 1851 · Височина – 154 мм · Обороти – 500 – 2100 об./мин"
  },
  {
    "name": "DeepCool CH360 DIGITAL WH",
    "slug": "deepcool-ch360-digital-wh",
    "sku": "AT-PC-R-CH360-WHAPE3D-G-1",
    "model": "R-CH360-WHAPE3D-G-1",
    "category": "kompyutarni-kutii",
    "brand": "DeepCool",
    "price": 79,
    "warranty": 24,
    "source": "https://desktop.bg/desktop_cases-deepcool-deepcool_ch360_digital_wh",
    "images": [
      "https://desktop.bg/system/images/490190/normal/deepcool_ch360_digital_wh.png",
      "https://desktop.bg/system/images/490189/normal/deepcool_ch360_digital_wh.png",
      "https://desktop.bg/system/images/490181/normal/deepcool_ch360_digital_wh.png"
    ],
    "specs": [
      ["Тип", "Mini Tower"],
      ["Формати на дънната платка", "Mini-ITX, Micro-ATX"],
      ["Цвят", "Бял"],
      ["Размери", "431 x 215 x 428 мм (ВхШхД)"],
      ["Макс. дължина на видеокарта", "378 мм"],
      ["Макс. височина на охладител", "165 мм"],
      ["Макс. дължина на захранване", "160 мм"],
      ["Формат на захранването", "ATX"],
      ["Предни портове", "1x USB Type-C, 1x USB 3.0, Комбо жак, LED Бутон"],
      ["Особености", "До 320 мм за видеокартата при монтиран преден радиатор."]
    ],
    "description": "Тип – Mini Tower · Формати на дънната платка – Mini-ITX, Micro-ATX · Цвят – Бял · Размери – 431 x 215 x 428 мм (ВхШхД)"
  },
  {
    "name": "MSI MAG FORGE 320R AIRFLOW",
    "slug": "msi-mag-forge-320r-airflow",
    "sku": "AT-PC-306-7G23R24-HH9",
    "model": "306-7G23R24-HH9",
    "category": "kompyutarni-kutii",
    "brand": "MSI",
    "price": 79,
    "warranty": 24,
    "source": "https://desktop.bg/desktop_cases-msi-msi_mag_forge_320r_airflow",
    "images": [
      "https://desktop.bg/system/images/484401/normal/msi_mag_forge_320r_airflow.jpg",
      "https://desktop.bg/system/images/484402/normal/msi_mag_forge_320r_airflow.jpg",
      "https://desktop.bg/system/images/484400/normal/msi_mag_forge_320r_airflow.jpg"
    ],
    "specs": [
      ["Тип", "Middle Tower"],
      ["Формати на дънната платка", "Mini-ITX, Micro-ATX, ATX"],
      ["Цвят", "Черен"],
      ["Размери", "498 x 210 x 472.5 мм (ВхШхД)"],
      ["Макс. дължина на видеокарта", "390 мм"],
      ["Макс. височина на охладител", "160 мм"],
      ["Макс. дължина на захранване", "200 мм"],
      ["Формат на захранването", "ATX"],
      ["Предни портове", "2x USB 3.2 Gen1 Type-A, Аудио жак, Микрофон жак, LED бутон"],
      ["Особености", "За захранване до 200 мм се отстранява тавата за дискове."]
    ],
    "description": "Тип – Middle Tower · Формати на дънната платка – Mini-ITX, Micro-ATX, ATX · Цвят – Черен · Размери – 498 x 210 x 472.5 мм (ВхШхД)"
  }
]
$catalog$::jsonb) loop
    select id into strict category_key from public.categories where slug=item->>'category' and is_active;
    select id into brand_key from public.brands where lower(name)=lower(item->>'brand');
    if brand_key is null then
      insert into public.brands(name,slug) values(item->>'brand',lower(item->>'brand')) returning id into brand_key;
    end if;
    insert into public.products(sku,slug,name,model,description,brand_id,category_id,price,stock,warranty_months,is_active)
    values(item->>'sku',item->>'slug',item->>'name',item->>'model',item->>'description',brand_key,category_key,
           (item->>'price')::numeric,5,(item->>'warranty')::int,true)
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
