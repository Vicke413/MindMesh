// Authentication Service with proper credential validation
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface SignupCredentials extends LoginCredentials {
  name: string;
}

// Helper to get all users from localStorage
function getAllUsers() {
  const usersRaw = localStorage.getItem('mindmesh_users');
  if (!usersRaw) return {};
  try {
    return JSON.parse(usersRaw);
  } catch {
    return {};
  }
}

// Helper to save all users to localStorage
function saveAllUsers(usersObj: Record<string, any>) {
  localStorage.setItem('mindmesh_users', JSON.stringify(usersObj));
}

export class AuthService {
  static async login(credentials: LoginCredentials): Promise<{ success: boolean; user?: any; error?: string }> {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const usersObj = getAllUsers();
    const user = usersObj[credentials.email];
    if (!user) {
      return { success: false, error: 'User not found' };
    }
    if (user.password !== credentials.password) {
      return { success: false, error: 'Invalid password' };
    }
    // Return user data without password
    const { password, ...userData } = user;
    return {
      success: true,
      user: userData
    };
  }
  
  static async signup(credentials: SignupCredentials): Promise<{ success: boolean; user?: any; error?: string }> {
    await new Promise(resolve => setTimeout(resolve, 2000));
    const usersObj = getAllUsers();
    if (usersObj[credentials.email]) {
      return { success: false, error: 'User already exists' };
    }
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      email: credentials.email,
      password: credentials.password,
      name: credentials.name,
      joinDate: new Date(),
      preferences: {
        theme: 'auto',
        notifications: true,
        voiceEnabled: false,
        language: 'en'
      },
      stats: {
        totalSessions: 0,
        streakDays: 0,
        favoriteEmotion: 'neutral',
        improvementScore: 50
      },
      personalSpace: undefined
    };
    usersObj[credentials.email] = newUser;
    saveAllUsers(usersObj);
    const { password, ...userData } = newUser;
    return {
      success: true,
      user: userData
    };
  }
  
  // Call this whenever user data is updated (e.g., mood history, personal space)
  static saveUserData(email: string, userData: any) {
    const usersObj = getAllUsers();
    if (usersObj[email]) {
      usersObj[email] = { ...usersObj[email], ...userData };
      saveAllUsers(usersObj);
    }
  }
  
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  static validatePassword(password: string): { valid: boolean; message?: string } {
    if (password.length < 6) {
      return { valid: false, message: 'Password must be at least 6 characters long' };
    }
    return { valid: true };
  }
}