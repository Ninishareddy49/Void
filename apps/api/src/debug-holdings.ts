
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const users = await prisma.user.findMany({
    include: {
      portfolios: {
        include: {
          holdings: true
        }
      }
    }
  })

  console.log('--- User Holdings ---')
  for (const user of users) {
    console.log(`User: ${user.name} (${user.email})`)
    for (const portfolio of user.portfolios) {
      console.log(`  Portfolio: ${portfolio.name}`)
      for (const holding of portfolio.holdings) {
        console.log(`    Symbol: "${holding.symbol}" | Name: "${holding.name}" | Asset: ${holding.assetType}`)
      }
    }
  }
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
