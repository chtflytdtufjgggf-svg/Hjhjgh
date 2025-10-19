
export interface Scene {
  id: number;
  description: string;
  imageUrl: string;
  playerAction?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  imageUrl: string;
}
