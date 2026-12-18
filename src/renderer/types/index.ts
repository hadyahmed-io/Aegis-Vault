export type ServiceType =
  | 'google'
  | 'discord'
  | 'microsoft'
  | 'epic'
  | 'steam'
  | 'ubisoft'
  | 'riot'
  | 'ea'
  | 'battlenet'
  | 'github'
  | 'gitlab'
  | 'bitbucket'
  | 'aws'
  | 'azure'
  | 'digitalocean'
  | 'cloudflare'
  | 'facebook'
  | 'instagram'
  | 'twitter'
  | 'reddit'
  | 'linkedin'
  | 'tiktok'
  | 'snapchat'
  | 'telegram'
  | 'dropbox'
  | 'mega'
  | 'proton'
  | 'paypal'
  | 'shopify'
  | 'wordpress'
  | 'notion'
  | 'openai'
  | 'spotify'
  | 'youtube'
  | 'generic';

export interface ServiceMetadata {
  id: ServiceType;
  label: string;
  category: string;
  defaultLoginUrl: string;
  defaultPasswordUrl: string;
  color: string;
}

export const SERVICE_CATALOG: ServiceMetadata[] = [
  {
    id: 'google',
    label: 'Google Accounts',
    category: 'Personal & Cloud',
    defaultLoginUrl: 'https://accounts.google.com/signin',
    defaultPasswordUrl: 'https://myaccount.google.com/signinoptions/password',
    color: '#4285F4'
  },
  {
    id: 'microsoft',
    label: 'Microsoft Account',
    category: 'Personal & Cloud',
    defaultLoginUrl: 'https://login.live.com/',
    defaultPasswordUrl: 'https://account.live.com/password/Change',
    color: '#00A4EF'
  },
  {
    id: 'discord',
    label: 'Discord',
    category: 'Social & Gaming',
    defaultLoginUrl: 'https://discord.com/login',
    defaultPasswordUrl: 'https://discord.com/channels/@me',
    color: '#5865F2'
  },
  {
    id: 'steam',
    label: 'Steam',
    category: 'Gaming',
    defaultLoginUrl: 'https://store.steampowered.com/login/',
    defaultPasswordUrl: 'https://help.steampowered.com/en/wizard/HelpChangePassword?redir=store/account/',
    color: '#171A21'
  },
  {
    id: 'epic',
    label: 'Epic Games',
    category: 'Gaming',
    defaultLoginUrl: 'https://www.epicgames.com/id/login',
    defaultPasswordUrl: 'https://www.epicgames.com/account/password',
    color: '#313131'
  },
  {
    id: 'ubisoft',
    label: 'Ubisoft',
    category: 'Gaming',
    defaultLoginUrl: 'https://connect.ubisoft.com/login',
    defaultPasswordUrl: 'https://account.ubisoft.com/en-US/security-settings',
    color: '#0080FF'
  },
  {
    id: 'riot',
    label: 'Riot Games',
    category: 'Gaming',
    defaultLoginUrl: 'https://authenticate.riotgames.com/',
    defaultPasswordUrl: 'https://account.riotgames.com/',
    color: '#D32936'
  },
  {
    id: 'ea',
    label: 'EA (Electronic Arts)',
    category: 'Gaming',
    defaultLoginUrl: 'https://signin.ea.com/p/juno/login',
    defaultPasswordUrl: 'https://myaccount.ea.com/cp-ui/security/index',
    color: '#FF4747'
  },
  {
    id: 'battlenet',
    label: 'Battle.net (Blizzard)',
    category: 'Gaming',
    defaultLoginUrl: 'https://account.battle.net/login',
    defaultPasswordUrl: 'https://account.battle.net/security',
    color: '#00AEFF'
  },
  {
    id: 'github',
    label: 'GitHub',
    category: 'Developer & Cloud',
    defaultLoginUrl: 'https://github.com/login',
    defaultPasswordUrl: 'https://github.com/settings/security',
    color: '#24292E'
  },
  {
    id: 'gitlab',
    label: 'GitLab',
    category: 'Developer & Cloud',
    defaultLoginUrl: 'https://gitlab.com/users/sign_in',
    defaultPasswordUrl: 'https://gitlab.com/-/user_settings/password/edit',
    color: '#FC6D26'
  },
  {
    id: 'bitbucket',
    label: 'Bitbucket',
    category: 'Developer & Cloud',
    defaultLoginUrl: 'https://id.atlassian.com/login',
    defaultPasswordUrl: 'https://id.atlassian.com/manage-profile/security',
    color: '#0052CC'
  },
  {
    id: 'aws',
    label: 'AWS (Amazon Web Services)',
    category: 'Developer & Cloud',
    defaultLoginUrl: 'https://signin.aws.amazon.com/console',
    defaultPasswordUrl: 'https://us-east-1.console.aws.amazon.com/iam/home#/security_credentials',
    color: '#FF9900'
  },
  {
    id: 'azure',
    label: 'Microsoft Azure',
    category: 'Developer & Cloud',
    defaultLoginUrl: 'https://portal.azure.com/',
    defaultPasswordUrl: 'https://mysignins.microsoft.com/security-info/password/change',
    color: '#0089D6'
  },
  {
    id: 'digitalocean',
    label: 'DigitalOcean',
    category: 'Developer & Cloud',
    defaultLoginUrl: 'https://cloud.digitalocean.com/login',
    defaultPasswordUrl: 'https://cloud.digitalocean.com/account/security',
    color: '#0080FF'
  },
  {
    id: 'cloudflare',
    label: 'Cloudflare',
    category: 'Developer & Cloud',
    defaultLoginUrl: 'https://dash.cloudflare.com/login',
    defaultPasswordUrl: 'https://dash.cloudflare.com/profile/authentication',
    color: '#F38020'
  },
  {
    id: 'facebook',
    label: 'Facebook',
    category: 'Social Media',
    defaultLoginUrl: 'https://www.facebook.com/login',
    defaultPasswordUrl: 'https://accountscenter.facebook.com/password_and_security/password/change',
    color: '#1877F2'
  },
  {
    id: 'instagram',
    label: 'Instagram',
    category: 'Social Media',
    defaultLoginUrl: 'https://www.instagram.com/accounts/login/',
    defaultPasswordUrl: 'https://www.instagram.com/accounts/password/change/',
    color: '#E4405F'
  },
  {
    id: 'twitter',
    label: 'X (Twitter)',
    category: 'Social Media',
    defaultLoginUrl: 'https://x.com/i/flow/login',
    defaultPasswordUrl: 'https://x.com/settings/password',
    color: '#1DA1F2'
  },
  {
    id: 'reddit',
    label: 'Reddit',
    category: 'Social Media',
    defaultLoginUrl: 'https://www.reddit.com/login/',
    defaultPasswordUrl: 'https://www.reddit.com/settings/account',
    color: '#FF4500'
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    category: 'Social Media',
    defaultLoginUrl: 'https://www.linkedin.com/login',
    defaultPasswordUrl: 'https://www.linkedin.com/mypreferences/d/change-password',
    color: '#0A66C2'
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    category: 'Social Media',
    defaultLoginUrl: 'https://www.tiktok.com/login/phone-or-email/email',
    defaultPasswordUrl: 'https://www.tiktok.com/setting',
    color: '#00F2FE'
  },
  {
    id: 'snapchat',
    label: 'Snapchat',
    category: 'Social Media',
    defaultLoginUrl: 'https://accounts.snapchat.com/accounts/v2/login',
    defaultPasswordUrl: 'https://accounts.snapchat.com/accounts/password_change',
    color: '#FFFC00'
  },
  {
    id: 'telegram',
    label: 'Telegram Web',
    category: 'Social Media',
    defaultLoginUrl: 'https://web.telegram.org/k/',
    defaultPasswordUrl: 'https://web.telegram.org/k/',
    color: '#26A5E4'
  },
  {
    id: 'dropbox',
    label: 'Dropbox',
    category: 'Personal & Cloud',
    defaultLoginUrl: 'https://www.dropbox.com/login',
    defaultPasswordUrl: 'https://www.dropbox.com/account/security',
    color: '#0061FF'
  },
  {
    id: 'mega',
    label: 'MEGA',
    category: 'Personal & Cloud',
    defaultLoginUrl: 'https://mega.nz/login',
    defaultPasswordUrl: 'https://mega.nz/fm/account/security',
    color: '#D9272E'
  },
  {
    id: 'proton',
    label: 'Proton (Mail / VPN)',
    category: 'Personal & Cloud',
    defaultLoginUrl: 'https://account.proton.me/login',
    defaultPasswordUrl: 'https://account.proton.me/u/0/mail/account-password',
    color: '#6D4AFF'
  },
  {
    id: 'paypal',
    label: 'PayPal',
    category: 'Finance & E-Commerce',
    defaultLoginUrl: 'https://www.paypal.com/signin',
    defaultPasswordUrl: 'https://www.paypal.com/myaccount/security/',
    color: '#003087'
  },
  {
    id: 'shopify',
    label: 'Shopify',
    category: 'Finance & E-Commerce',
    defaultLoginUrl: 'https://accounts.shopify.com/lookup',
    defaultPasswordUrl: 'https://accounts.shopify.com/accounts/security',
    color: '#95BF47'
  },
  {
    id: 'wordpress',
    label: 'WordPress',
    category: 'Productivity & Web',
    defaultLoginUrl: 'https://wordpress.com/log-in',
    defaultPasswordUrl: 'https://wordpress.com/me/security',
    color: '#21759B'
  },
  {
    id: 'notion',
    label: 'Notion',
    category: 'Productivity & Web',
    defaultLoginUrl: 'https://www.notion.so/login',
    defaultPasswordUrl: 'https://www.notion.so/my-account',
    color: '#FFFFFF'
  },
  {
    id: 'openai',
    label: 'OpenAI (ChatGPT)',
    category: 'Productivity & Web',
    defaultLoginUrl: 'https://chatgpt.com/auth/login',
    defaultPasswordUrl: 'https://platform.openai.com/settings/profile',
    color: '#10A37F'
  },
  {
    id: 'spotify',
    label: 'Spotify',
    category: 'Personal & Cloud',
    defaultLoginUrl: 'https://accounts.spotify.com/en/login',
    defaultPasswordUrl: 'https://www.spotify.com/account/change-password/',
    color: '#1DB954'
  },
  {
    id: 'youtube',
    label: 'YouTube',
    category: 'Social Media',
    defaultLoginUrl: 'https://accounts.google.com/signin',
    defaultPasswordUrl: 'https://myaccount.google.com/signinoptions/password',
    color: '#FF0000'
  },
  {
    id: 'generic',
    label: 'Any Custom Website (Generic)',
    category: 'Custom',
    defaultLoginUrl: '',
    defaultPasswordUrl: '',
    color: '#64748B'
  }
];

export function getServiceMetadata(service: ServiceType): ServiceMetadata {
  return SERVICE_CATALOG.find(s => s.id === service) || SERVICE_CATALOG[SERVICE_CATALOG.length - 1];
}

export interface CustomSelectors {
  usernameSelector?: string;
  passwordSelector?: string;
  newPasswordSelector?: string;
  confirmPasswordSelector?: string;
  saveButtonSelector?: string;
  loginButtonSelector?: string;
}

export interface Account {
  id: string;
  name: string;
  service: ServiceType;
  username: string;
  password: string; // Decrypted in memory when unlocked, AES-256 encrypted on disk
  loginUrl: string;
  passwordPageUrl: string;
  folderId: string;
  tags: string[];
  notes?: string;
  lastPasswordChange: string; // ISO String
  lastModified: string; // ISO String
  status: 'synced' | 'pending' | 'failed' | 'requires_action';
  selectors?: CustomSelectors;
}

export interface PasswordHistoryEntry {
  id: string;
  accountId: string;
  encryptedPassword: string;
  changedAt: string;
}

export interface Folder {
  id: string;
  name: string;
  icon?: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface BatchConfig {
  accountIds: string[];
  mode: 'same' | 'unique';
  singlePassword?: string;
  dryRun: boolean;
  autoBackup: boolean;
  maxRetries: number;
}

export interface AccountExecutionResult {
  accountId: string;
  accountName: string;
  service: ServiceType;
  status: 'success' | 'failed' | 'requires_action' | 'skipped' | 'dry_run_success';
  newPassword?: string;
  error?: string;
  errorStep?: string;
  screenshotPath?: string;
  timestamp: string;
}

export interface SecurityChallengeEvent {
  accountId: string;
  accountName: string;
  service: ServiceType;
  promptMessage: string;
  challengeType: '2fa' | 'captcha' | 'email' | 'device' | 'manual_assist';
  currentPassword?: string;
  targetNewPassword?: string;
}

export interface BatchExecutionState {
  status: 'idle' | 'running' | 'paused' | 'stopped' | 'completed' | 'cancelled';
  totalCount: number;
  currentIndex: number;
  currentAccountId?: string;
  currentAccountName?: string;
  currentService?: ServiceType;
  currentStep?: string;
  completedAccountIds: string[];
  results: AccountExecutionResult[];
  startTime?: number;
  endTime?: number;
  requires2FA?: SecurityChallengeEvent;
  liveLogs: string[];
}

export interface AuditLog {
  id: string;
  timestamp: string;
  accountId?: string;
  accountName?: string;
  operation: string;
  status: 'success' | 'failure' | 'warning' | 'info';
  details: string;
  screenshotPath?: string;
}

export interface AppSettings {
  autoLockMinutes: number;
  historyLimit: number;
  theme: 'dark';
  screenshotsEnabled: boolean;
  maxRetries: number;
  defaultDryRun: boolean;
  autoBackupBeforeBatch: boolean;
}

export interface VaultStats {
  totalAccounts: number;
  weakPasswordsCount: number;
  oldPasswordsCount: number; // > 90 days
  reusedPasswordsCount: number;
  securityScore: number;
  lastBackupDate?: string;
}
