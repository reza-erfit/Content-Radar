import { prisma } from "../src/lib/db";
import { toDateKey } from "../src/lib/utils";

async function main() {
  const date = toDateKey();

  const source = await prisma.source.upsert({
    where: { url: "https://example.com/sample-ai-trend" },
    update: {},
    create: {
      platform: "seed",
      url: "https://example.com/sample-ai-trend",
      title: "Sample AI trend source",
      author: "Seed",
      rawText: "Ini sample source supaya dashboard langsung punya data setelah seed.",
      metrics: { seed: true }
    }
  });

  await prisma.dailyIdea.create({
    data: {
      date,
      title: "Kenapa AI Gratis Justru Bisa Jadi Produk Paling Mahal",
      contentType: "Reels/TikTok",
      bestPlatform: "Instagram Reels + TikTok",
      trendSignal: "Audiens makin sering mencoba tools AI gratis tanpa paham tradeoff.",
      whyNow: "AI makin masuk ke workflow harian: belajar, kerja, nulis, desain, editing, dan decision making.",
      sources: [
        {
          title: source.title,
          url: source.url,
          date,
          proves: "Sample source untuk memastikan UI dashboard tampil."
        }
      ],
      angle: "Bukan teori konspirasi jual data. Angle yang lebih matang: habit formation, ecosystem lock-in, distribution, dan market capture.",
      hooks: [
        "Lu pikir AI gratis karena mereka baik?",
        "Nggak ada makan siang gratis. Termasuk AI.",
        "Yang mahal dari AI bukan aplikasinya. Yang mahal adalah kebiasaan lo."
      ],
      coreMessage: "AI gratis sering menjadi strategi distribusi dan pembentukan kebiasaan, bukan sekadar kemurahan hati.",
      scriptSkeleton: {
        opening: "Lu sadar nggak kenapa AI secanggih ini bisa dikasih gratis?",
        context: "Banyak orang jawabnya simpel: data pribadi.",
        twistInsight: "Padahal target mereka sering lebih besar: jadi layer yang lo pakai tiap hari.",
        example: "Kalau lo pakai AI buat belajar, kerja, nulis, dan curhat, dia bukan lagi tools. Dia jadi kebiasaan.",
        closing: "Pertanyaannya bukan: AI ini gratis atau bayar? Tapi: kalau besok dia hilang, hidup lo masih jalan nggak?"
      },
      visualDirection: "Dark UI, screen recording tools AI, fast cuts, glitch text, overlay 'free is a strategy'.",
      carousel: [
        { slide: 1, text: "AI gratis itu bukan cuma soal data.", visual: "Big bold text + UI AI tools" },
        { slide: 2, text: "Yang mereka incar: kebiasaan.", visual: "Calendar/workflow visual" },
        { slide: 3, text: "Kalau AI masuk workflow, switching cost naik.", visual: "Chain/lock-in metaphor" },
        { slide: 4, text: "Produk gratis bisa jadi pintu market capture.", visual: "Funnel graphic" },
        { slide: 5, text: "Tapi bukan berarti semua jahat.", visual: "Balanced scale" },
        { slide: 6, text: "Yang penting: sadar tradeoff.", visual: "Checklist" },
        { slide: 7, text: "Lo pakai AI untuk apa tiap hari?", visual: "CTA comment" }
      ],
      caption: "Kadang yang paling mahal bukan tools-nya. Tapi kebiasaan yang pelan-pelan kebentuk.",
      riskCheck: "Jangan klaim perusahaan menjual data kecuali ada sumber spesifik. Framing aman: model bisnis dan strategi distribusi.",
      confidenceScore: 8,
      productionDifficulty: "Low",
      priority: "Post today"
    }
  });

  console.log("Seed done");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
