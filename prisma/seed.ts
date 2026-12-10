/**
 * Demo verisi: 3 aylık gerçekçi işlemlerle bir test kullanıcısı oluşturur.
 *   E-posta: demo@cuzdanim.app   Şifre: demo1234
 * Tekrar çalıştırılabilir: demo kullanıcısı silinip yeniden oluşturulur.
 * Tarihler bugüne göre hesaplanır, böylece demo her zaman güncel görünür.
 */
import "dotenv/config";
import { createPrismaClient } from "../src/lib/db-client";
import { createUser } from "../src/server/repositories/users";
import { parseDay, todayString } from "../src/lib/finance/dates";

const DEMO_EMAIL = "demo@cuzdanim.app";
const DEMO_PASSWORD = "demo1234";

const db = createPrismaClient();

// Her çalıştırmada aynı sonucu veren basit rastgele sayı üreteci (mulberry32)
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const random = rng(2026);
const between = (min: number, max: number) => Math.round(min + random() * (max - min));
const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)];
const tl = (amount: number) => Math.round(amount * 100); // ₺ → kuruş

type Item = {
  category: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  day: number;
  description: string;
};

function monthItems(isWinter: boolean): Item[] {
  const items: Item[] = [
    {
      category: "Harçlık",
      type: "INCOME",
      amount: tl(6000),
      day: 1,
      description: "Ailemden harçlık",
    },
    { category: "Burs", type: "INCOME", amount: tl(4000), day: 7, description: "Burs ödemesi" },
    {
      category: "Ek İş",
      type: "INCOME",
      amount: tl(between(2500, 3500)),
      day: 25,
      description: "Kafede yarı zamanlı iş",
    },
    {
      category: "Kira",
      type: "EXPENSE",
      amount: tl(8000),
      day: 2,
      description: "Ev kirası (payım)",
    },
    {
      category: "Faturalar",
      type: "EXPENSE",
      amount: tl(between(420, 650)),
      day: 12,
      description: "Elektrik faturası",
    },
    {
      category: "Faturalar",
      type: "EXPENSE",
      amount: tl(isWinter ? between(900, 1400) : between(250, 400)),
      day: 15,
      description: "Doğalgaz faturası",
    },
    { category: "Faturalar", type: "EXPENSE", amount: tl(400), day: 18, description: "İnternet" },
    {
      category: "Faturalar",
      type: "EXPENSE",
      amount: tl(350),
      day: 20,
      description: "Telefon faturası",
    },
    {
      category: "Abonelikler",
      type: "EXPENSE",
      amount: 5999,
      day: 8,
      description: "Müzik aboneliği (öğrenci)",
    },
    {
      category: "Abonelikler",
      type: "EXPENSE",
      amount: 14999,
      day: 14,
      description: "Dizi platformu",
    },
  ];

  for (let i = 0; i < 4; i++) {
    items.push({
      category: "Ulaşım",
      type: "EXPENSE",
      amount: tl(pick([200, 250, 300])),
      day: between(1, 28),
      description: "Toplu taşıma kartı dolumu",
    });
  }
  for (let i = 0; i < 18; i++) {
    items.push({
      category: "Yemek",
      type: "EXPENSE",
      amount: tl(between(60, 380)),
      day: between(1, 28),
      description: pick([
        "Yemekhane",
        "Kahve",
        "Döner",
        "Pizza siparişi",
        "Öğle yemeği",
        "Simit ve çay",
        "Burger",
        "Tatlıcı",
      ]),
    });
  }
  for (let i = 0; i < 5; i++) {
    items.push({
      category: "Market",
      type: "EXPENSE",
      amount: tl(between(250, 1100)),
      day: between(1, 28),
      description: pick(["Haftalık market", "Manav", "Temizlik malzemesi", "Market alışverişi"]),
    });
  }
  for (let i = 0; i < 3; i++) {
    items.push({
      category: "Eğlence",
      type: "EXPENSE",
      amount: tl(between(150, 600)),
      day: between(1, 28),
      description: pick(["Sinema", "Arkadaşlarla dışarı", "Bowling", "Oyun (indirim)"]),
    });
  }
  items.push({
    category: "Eğitim",
    type: "EXPENSE",
    amount: tl(between(150, 650)),
    day: between(1, 28),
    description: pick(["Ders kitabı", "Fotokopi", "Online kurs"]),
  });
  if (random() < 0.6)
    items.push({
      category: "Giyim",
      type: "EXPENSE",
      amount: tl(between(400, 1500)),
      day: between(1, 28),
      description: pick(["Mont", "Ayakkabı", "Tişört"]),
    });
  if (random() < 0.5)
    items.push({
      category: "Sağlık",
      type: "EXPENSE",
      amount: tl(between(80, 350)),
      day: between(1, 28),
      description: "Eczane",
    });
  return items;
}

async function main() {
  await db.user.deleteMany({ where: { email: DEMO_EMAIL } });
  const user = await createUser(db, {
    name: "Demo Öğrenci",
    email: DEMO_EMAIL,
    password: DEMO_PASSWORD,
  });
  const categories = await db.category.findMany({ where: { userId: user.id } });
  const categoryId = (name: string, type: string) => {
    const found = categories.find((c) => c.name === name && c.type === type);
    if (!found) throw new Error(`Kategori yok: ${name}`);
    return found.id;
  };

  const today = parseDay(todayString())!;
  const rows: {
    userId: string;
    categoryId: string;
    type: string;
    amount: number;
    date: Date;
    description: string;
  }[] = [];

  for (let offset = 2; offset >= 0; offset--) {
    const y = today.getUTCFullYear();
    const m = today.getUTCMonth() - offset;
    const isCurrent = offset === 0;
    const month = new Date(Date.UTC(y, m, 1)).getUTCMonth();
    const isWinter = [10, 11, 0, 1, 2].includes(month);

    const items = monthItems(isWinter);
    if (isCurrent) {
      // Dashboard'da bütçe uyarılarının görünmesi için: eğlence limiti aşılsın,
      // yemek limitinin %80'i geçilsin.
      items.push({
        category: "Eğlence",
        type: "EXPENSE",
        amount: tl(1650),
        day: 1,
        description: "Konser bileti",
      });
      const maxDay = today.getUTCDate();
      let yemek = items
        .filter((i) => i.category === "Yemek" && i.day <= maxDay)
        .reduce((s, i) => s + i.amount, 0);
      while (yemek < tl(3700)) {
        const amount = tl(between(150, 350));
        items.push({
          category: "Yemek",
          type: "EXPENSE",
          amount,
          day: between(1, maxDay),
          description: pick(["Akşam yemeği", "Kahve", "Yemek siparişi"]),
        });
        yemek += amount;
      }
    }

    for (const item of items) {
      const date = new Date(Date.UTC(y, m, item.day));
      if (date > today) continue; // gelecekteki işlemleri ekleme
      rows.push({
        userId: user.id,
        categoryId: categoryId(item.category, item.type),
        type: item.type,
        amount: item.amount,
        date,
        description: item.description,
      });
    }
  }

  await db.transaction.createMany({ data: rows });

  const budgets: [string, number][] = [
    ["Yemek", 4500],
    ["Market", 3000],
    ["Ulaşım", 1200],
    ["Eğlence", 1500],
    ["Abonelikler", 300],
  ];
  await db.budget.createMany({
    data: budgets.map(([name, limit]) => ({
      userId: user.id,
      categoryId: categoryId(name, "EXPENSE"),
      monthlyLimit: tl(limit),
    })),
  });

  console.log(`✔ Demo kullanıcısı hazır: ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(`  ${rows.length} işlem, ${budgets.length} bütçe oluşturuldu.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
