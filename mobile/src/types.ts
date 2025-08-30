export type User = { id: string; email: string; name: string; username?: string; avatarUrl?: string };
export type Me = { user: User };
export type Message = { id: string; chatId: string; from: string; ciphertext: string; nonce: string; contentType?: 'text'|'image'|'file'; mediaUrl?: string; createdAt: string };
