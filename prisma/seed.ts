import { PrismaClient, Role, PostVisibility } from '@prisma/client';
import { AuthUtil } from '../src/utils/auth';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  await prisma.activity.deleteMany();
  await prisma.adminAction.deleteMany();
  await prisma.block.deleteMany();
  await prisma.follow.deleteMany();
  await prisma.like.deleteMany();
  await prisma.post.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  console.log('✅ Cleared existing data');

  // Create Owner
  const ownerPassword = await AuthUtil.hashPassword('owner123');
  const owner = await prisma.user.create({
    data: {
      email: 'owner@inklesocial.com',
      username: 'owner',
      password: ownerPassword,
      firstName: 'System',
      lastName: 'Owner',
      bio: 'Platform owner',
      role: Role.OWNER,
    },
  });

  console.log('✅ Created owner:', owner.username);

  // Create Admins
  const admin1Password = await AuthUtil.hashPassword('admin123');
  const admin1 = await prisma.user.create({
    data: {
      email: 'admin1@inklesocial.com',
      username: 'admin1',
      password: admin1Password,
      firstName: 'Admin',
      lastName: 'One',
      bio: 'Platform administrator',
      role: Role.ADMIN,
    },
  });

  const admin2Password = await AuthUtil.hashPassword('admin123');
  const admin2 = await prisma.user.create({
    data: {
      email: 'admin2@inklesocial.com',
      username: 'admin2',
      password: admin2Password,
      firstName: 'Admin',
      lastName: 'Two',
      bio: 'Platform administrator',
      role: Role.ADMIN,
    },
  });

  console.log('✅ Created admins:', admin1.username, admin2.username);

  // Create Regular Users
  const users = [];
  for (let i = 1; i <= 10; i++) {
    const userPassword = await AuthUtil.hashPassword(`user${i}123`);
    const user = await prisma.user.create({
      data: {
        email: `user${i}@inklesocial.com`,
        username: `user${i}`,
        password: userPassword,
        firstName: `User`,
        lastName: `${i}`,
        bio: `This is user ${i}'s bio. I love social networking!`,
        role: Role.USER,
      },
    });
    users.push(user);
  }

  console.log('✅ Created 10 users');

  // Create Posts
  const allUsers = [owner, admin1, admin2, ...users];
  const posts = [];

  for (let i = 0; i < allUsers.length; i++) {
    const user = allUsers[i];
    
    // Each user creates 2-3 posts
    const postCount = Math.floor(Math.random() * 2) + 2;
    
    for (let j = 0; j < postCount; j++) {
      const visibility = [PostVisibility.PUBLIC, PostVisibility.PUBLIC, PostVisibility.FOLLOWERS_ONLY][Math.floor(Math.random() * 3)];
      
      const post = await prisma.post.create({
        data: {
          content: `This is post ${j + 1} by ${user.username}. ${getRandomPostContent()}`,
          authorId: user.id,
          visibility,
        },
      });
      
      posts.push(post);

      // Create activity
      await prisma.activity.create({
        data: {
          type: 'POST_CREATED',
          actorId: user.id,
          postId: post.id,
          metadata: { content: post.content.substring(0, 100) },
        },
      });
    }
  }

  console.log(`✅ Created ${posts.length} posts`);

  // Create Follows
  let followCount = 0;
  for (let i = 0; i < users.length; i++) {
    for (let j = 0; j < users.length; j++) {
      if (i !== j && Math.random() > 0.5) {
        const follow = await prisma.follow.create({
          data: {
            followerId: users[i].id,
            followingId: users[j].id,
          },
        });

        await prisma.activity.create({
          data: {
            type: 'USER_FOLLOWED',
            actorId: users[i].id,
            followId: follow.id,
            metadata: {
              targetUserId: users[j].id,
              targetUsername: users[j].username,
            },
          },
        });

        followCount++;
      }
    }
  }

  console.log(`✅ Created ${followCount} follows`);

  // Create Likes
  let likeCount = 0;
  for (const user of users) {
    const randomPosts = posts.sort(() => 0.5 - Math.random()).slice(0, Math.floor(Math.random() * 10) + 5);
    
    for (const post of randomPosts) {
      if (post.authorId !== user.id) {
        try {
          const like = await prisma.like.create({
            data: {
              userId: user.id,
              postId: post.id,
            },
          });

          await prisma.activity.create({
            data: {
              type: 'POST_LIKED',
              actorId: user.id,
              postId: post.id,
              likeId: like.id,
              metadata: {
                postAuthor: post.authorId,
                postContent: post.content.substring(0, 100),
              },
            },
          });

          likeCount++;
        } catch (error) {
          // Duplicate like, skip
        }
      }
    }
  }

  console.log(`✅ Created ${likeCount} likes`);

  // Create some blocks
  await prisma.block.create({
    data: {
      blockerId: users[0].id,
      blockedId: users[9].id,
    },
  });

  await prisma.block.create({
    data: {
      blockerId: users[5].id,
      blockedId: users[3].id,
    },
  });

  console.log('✅ Created 2 blocks');

  console.log('\n🎉 Database seeding completed successfully!\n');
  console.log('📝 Test Credentials:');
  console.log('   Owner:  owner@inklesocial.com / owner123');
  console.log('   Admin:  admin1@inklesocial.com / admin123');
  console.log('   User:   user1@inklesocial.com / user1123');
  console.log('   (Users: user1-user10 with password user[N]123)\n');
}

function getRandomPostContent(): string {
  const contents = [
    'Just had an amazing day! #blessed',
    'Working on some exciting projects. Stay tuned! 🚀',
    'Coffee is life ☕',
    'Learning something new every day.',
    'Grateful for this community! ❤️',
    'Building in public is the way to go!',
    'What a beautiful sunset today! 🌅',
    'Excited about the future of social media!',
    'Just finished an amazing book. Highly recommend!',
    'Time to connect with amazing people here!',
  ];

  return contents[Math.floor(Math.random() * contents.length)];
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
