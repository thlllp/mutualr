import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

const SEED_PASSWORD = "password123";
const SEED_EMAILS = [
  "alice@example.com",
  "marcus@example.com",
  "priya@example.com",
  "sam@example.com",
  "dana@example.com",
];

async function main() {
  // Re-runnable: clear out any previous seed data first (cascades to
  // their posts/comments) so this script can be run more than once.
  await prisma.user.deleteMany({ where: { email: { in: SEED_EMAILS } } });

  const passwordHash = await bcrypt.hash(SEED_PASSWORD, 10);

  const [alice, marcus, priya, sam, dana] = await Promise.all([
    prisma.user.create({
      data: {
        name: "Alice Chen",
        email: "alice@example.com",
        passwordHash,
        zip: "94110",
        radiusMiles: 5,
        bio: "Mission District. Happy to lend tools or help carry things.",
      },
    }),
    prisma.user.create({
      data: {
        name: "Marcus Bell",
        email: "marcus@example.com",
        passwordHash,
        zip: "94103",
        radiusMiles: 5,
        bio: "SoMa. Grow more tomatoes than I can eat every summer.",
      },
    }),
    prisma.user.create({
      data: {
        name: "Priya Patel",
        email: "priya@example.com",
        passwordHash,
        zip: "94114",
        radiusMiles: 10,
        bio: "Castro. Work from home, so I'm flexible during the day.",
      },
    }),
    prisma.user.create({
      data: {
        name: "Sam Rivera",
        email: "sam@example.com",
        passwordHash,
        zip: "94117",
        radiusMiles: 5,
        bio: "Haight-Ashbury. Software engineer, glad to help debug stuff.",
      },
    }),
    prisma.user.create({
      data: {
        name: "Dana Okafor",
        email: "dana@example.com",
        passwordHash,
        zip: "10001",
        radiusMiles: 5,
        bio: "Chelsea, NYC. Here to show the radius filter actually works.",
      },
    }),
  ]);

  const [couchPost, , dogPost, , , , tutorPost] = await Promise.all([
    prisma.post.create({
      data: {
        type: "REQUEST",
        title: "Need help moving a couch Saturday",
        description:
          "Moving a 3-seat couch from my apartment to a truck. Should take 20 min, any time Saturday works.",
        category: "Moving & hauling",
        status: "OPEN",
        authorId: alice.id,
      },
    }),
    prisma.post.create({
      data: {
        type: "OFFER",
        title: "Free tomatoes from my garden",
        description:
          "Way more than I can eat. Come by any evening this week and take a bag.",
        category: "Yard & garden",
        status: "OPEN",
        authorId: marcus.id,
      },
    }),
    prisma.post.create({
      data: {
        type: "REQUEST",
        title: "Anyone free to watch my dog Friday night?",
        description:
          "Just a few hours while I'm at a wedding. She's a very chill 6-year-old lab mix.",
        category: "Pet care",
        status: "CLAIMED",
        authorId: priya.id,
      },
    }),
    prisma.post.create({
      data: {
        type: "OFFER",
        title: "I can help debug your website or app",
        description:
          "Python/JS/general web stuff. Happy to pair over a call or in person.",
        category: "Tech help",
        status: "OPEN",
        authorId: sam.id,
      },
    }),
    prisma.post.create({
      data: {
        type: "OFFER",
        title: "Extra vegetables from my CSA box",
        description: "Getting more kale and squash than I can use. First come first served.",
        category: "Food & cooking",
        status: "COMPLETED",
        authorId: alice.id,
      },
    }),
    prisma.post.create({
      data: {
        type: "REQUEST",
        title: "Ride to the airport next Tuesday morning",
        description: "6am flight, SFO. Happy to chip in for gas (informally, no cash rule respected!).",
        category: "Transportation",
        status: "OPEN",
        authorId: marcus.id,
      },
    }),
    prisma.post.create({
      data: {
        type: "REQUEST",
        title: "Need a math tutor for my daughter",
        description: "8th grade algebra, once a week after school.",
        category: "Tutoring",
        status: "OPEN",
        authorId: dana.id,
      },
    }),
  ]);

  await Promise.all([
    prisma.comment.create({
      data: {
        body: "I can help Saturday morning, I'm two blocks away!",
        postId: couchPost.id,
        authorId: marcus.id,
      },
    }),
    prisma.comment.create({
      data: {
        body: "What time works for you? I'm free after 4pm.",
        postId: couchPost.id,
        authorId: sam.id,
      },
    }),
    prisma.comment.create({
      data: {
        body: "I've got her for Friday, have fun at the wedding!",
        postId: dogPost.id,
        authorId: alice.id,
      },
    }),
  ]);

  console.log(`Seeded ${5} users and ${7} posts.`);
  console.log(`All seed accounts use the password: ${SEED_PASSWORD}`);
  console.log(
    `Emails: ${[alice, marcus, priya, sam, dana].map((u) => u.email).join(", ")}`
  );
  console.log(`(${tutorPost.title} — dana@example.com is in NYC, outside the SF users' radius)`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
