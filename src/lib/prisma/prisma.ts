import { PrismaClient } from '@prisma/client';

// Declare a global variable for the PrismaClient
let prisma: PrismaClient;

// In a serverless environment like Vercel, Prisma Client should be a singleton
// to avoid creating a new client instance on every request.
if (process.env.NODE_ENV === 'production') {
    prisma = new PrismaClient({log: ['query', 'info', 'warn', 'error'],});
} else {
    // In development, we can use a global variable to avoid creating a new client
    // each time the file is imported.
    if (!(global as any).prisma) {
        (global as any).prisma = new PrismaClient({log: ['query', 'info', 'warn', 'error'],});
    }
    prisma = (global as any).prisma;
}

export default prisma;
