
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const users = await prisma.user.findMany({
    include: {
      _count: {
        select: { transactions: true }
      }
    }
  })

  console.log('Users found:', users.length)
  const activeUser = users.find(u => u._count.transactions > 0)
  if (activeUser) {
    console.log(`TEST_USER_ID: ${activeUser.id}`)
    console.log(`Transactions: ${activeUser._count.transactions}`)
  } else {
    console.log('No users with transactions found.')
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect()
  })
