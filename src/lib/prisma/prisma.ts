import PrismaClient from '@prisma/client';

// Extend the NodeJS global type with our prisma client
declare global {
    // eslint-disable-next-line no-var
    let prisma: PrismaClient | undefined;
}

// Initialize prisma client
const prisma = global.prisma || new PrismaClient({
    log: ['query', 'info', 'warn', 'error'],
});

// Store in global object in development to prevent hot-reload issues
if (process.env.NODE_ENV !== 'production') {
    global.prisma = prisma;
}

export default prisma;