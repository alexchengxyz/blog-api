import { User as PrismaUser } from '@prisma/client';

export interface UserWith2FA extends PrismaUser {
  usedRecoveryCodes: string | null;
}
