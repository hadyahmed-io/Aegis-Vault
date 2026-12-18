import React, { useState } from 'react';
import {
  Account,
  Folder,
  Tag,
  ServiceType,
  SERVICE_CATALOG,
  getServiceMetadata
} from '../../types';
import {
  X,
  Eye,
  EyeOff,
  Save,
  Sliders,
  Globe,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Copy,
  Check
} from 'lucide-react';
import { BrandAvatar, PasswordStrengthIndicator } from '../ui/primitives';

interface AccountModalProps {
  account?: Account | null;
  folders: Folder[];
  tags: Tag[];
  onSave: (acc: Account) => Promise<void>;
  onClose: () => void;
}

export const AccountModal: React.FC<AccountModalProps> = ({
  account,
  folders,
  tags,
  onSave,
  onClose
}) => {
  const initialService: ServiceType = account?.service || 'google';
  const initialMeta = getServiceMetadata(initialService);

  const [name, setName] = useState(account?.name || initialMeta.label);
  const [service, setService] = useState<ServiceType>(initialService);
  const [username, setUsername] = useState(account?.username || '');
  const [password, setPassword] = useState(account?.password || '');
  const [loginUrl, setLoginUrl] = useState(account?.loginUrl || initialMeta.defaultLoginUrl);
  const [passwordPageUrl, setPasswordPageUrl] = useState(
    account?.passwordPageUrl || initialMeta.defaultPasswordUrl
  );
  const [folderId, setFolderId] = useState(account?.folderId || folders[0]?.id || 'f-personal');
  const [selectedTags, setSelectedTags] = useState<string[]>(account?.tags || []);
  const [showPassword, setShowPassword] = useState(false);
  const [copiedPass, setCopiedPass] = useState(false);
  const [notes, setNotes] = useState(account?.notes || '');
  const [showCustomSelectors, setShowCustomSelectors] = useState(
    Boolean(
      account?.selectors?.usernameSelector ||
        account?.selectors?.passwordSelector ||
        account?.selectors?.newPasswordSelector
    )
  );
  const [usernameSelector, setUsernameSelector] = useState(
    account?.selectors?.usernameSelector || ''
  );
  const [passwordSelector, setPasswordSelector] = useState(
    account?.selectors?.passwordSelector || ''
  );
  const [newPasswordSelector, setNewPasswordSelector] = useState(
    account?.selectors?.newPasswordSelector || ''
  );
  const [confirmPasswordSelector, setConfirmPasswordSelector] = useState(
    account?.selectors?.confirmPasswordSelector || ''
  );
  const [saveButtonSelector, setSaveButtonSelector] = useState(
    account?.selectors?.saveButtonSelector || ''
  );
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState('');

  const activeMeta = getServiceMetadata(service);

  const handleServiceChange = (newService: ServiceType) => {
    const prevMeta = getServiceMetadata(service);
    setService(newService);
    const meta = getServiceMetadata(newService);
    setLoginUrl(meta.defaultLoginUrl);
    setPasswordPageUrl(meta.defaultPasswordUrl);
    if (!name || name === prevMeta.label) {
      setName(meta.label);
    }
    if (meta.category.includes('Gaming')) setFolderId('f-gaming');
    else if (meta.category.includes('Developer')) setFolderId('f-dev');
    else if (meta.category.includes('Social')) setFolderId('f-social');
    else setFolderId('f-personal');
  };

  const toggleTag = (tagId: string) => {
    if (selectedTags.includes(tagId)) {
      setSelectedTags(selectedTags.filter((t) => t !== tagId));
    } else {
      setSelectedTags([...selectedTags, tagId]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError('');

    if (!name.trim() || !username.trim() || !password) {
      setValidationError('Account name, username/identifier, and password are required.');
      return;
    }

    setSaving(true);
    const meta = getServiceMetadata(service);
    const now = new Date().toISOString();
    const newAcc: Account = {
      id: account?.id || `acc-${Date.now()}`,
      name: name.trim(),
      service,
      username: username.trim(),
      password,
      loginUrl: loginUrl.trim() || meta.defaultLoginUrl,
      passwordPageUrl: passwordPageUrl.trim() || meta.defaultPasswordUrl,
      folderId,
      tags: selectedTags,
      notes,
      lastPasswordChange: account?.lastPasswordChange || now,
      lastModified: now,
      status: account?.status || 'synced',
      selectors:
        usernameSelector ||
        passwordSelector ||
        newPasswordSelector ||
        confirmPasswordSelector ||
        saveButtonSelector
          ? {
              usernameSelector: usernameSelector || undefined,
              passwordSelector: passwordSelector || undefined,
              newPasswordSelector: newPasswordSelector || undefined,
              confirmPasswordSelector: confirmPasswordSelector || undefined,
              saveButtonSelector: saveButtonSelector || undefined
            }
          : undefined
    };

    await onSave(newAcc);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#060A15]/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-2xl aegis-card-elevated rounded-2xl shadow-modal overflow-hidden flex flex-col max-h-[88vh] animate-scale-in">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#1E2C4F] bg-[#080D1C]/85 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandAvatar service={service} size="md" />
            <div>
              <h2 className="text-sm font-bold text-[#F3F6FF]">
                {account ? 'Edit Vault Account' : 'Add Account to Vault'}
              </h2>
              <p className="text-xs text-[#6E7FA3] mt-0.5">
                {activeMeta.label} • {activeMeta.category}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6E7FA3] hover:text-[#F3F6FF] hover:bg-[#151D34] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {validationError && (
            <div className="p-3 rounded-xl bg-[#F04472]/12 border border-[#F04472]/35 text-[#FF789C] text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Section 1: Service & Identity */}
          <div className="space-y-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6E7FA3]">
              Service &amp; Account Identity
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
                  Platform / Service <span className="text-[#F04472]">*</span>
                </label>
                <select
                  value={service}
                  onChange={(e) => handleServiceChange(e.target.value as ServiceType)}
                  className="w-full aegis-input rounded-xl px-3 py-2 text-xs"
                >
                  {SERVICE_CATALOG.map((opt) => (
                    <option key={opt.id} value={opt.id} className="bg-[#0E162B] text-[#F3F6FF]">
                      {opt.label} ({opt.category})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-[#6E7FA3] mt-1">
                  Select a supported platform or &ldquo;Any Custom Website&rdquo;.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
                  Account Label <span className="text-[#F04472]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Primary Workspace"
                  className="w-full aegis-input rounded-xl px-3 py-2 text-xs"
                />
                <p className="text-[11px] text-[#6E7FA3] mt-1">
                  Display name shown in your vault and audit logs.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Authentication Credentials */}
          <div className="space-y-3.5 pt-4 border-t border-[#1E2C4F]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6E7FA3]">
              Authentication Credentials
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
                  {service === 'steam'
                    ? 'Steam Account Name (Not Email) *'
                    : service === 'riot'
                    ? 'Riot Games Username (Not Email) *'
                    : 'Username or Email *'}
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={
                    service === 'steam'
                      ? 'e.g. my_steam_login (NOT email)'
                      : service === 'riot'
                      ? 'e.g. my_riot_username (NOT email)'
                      : 'username or user@example.com'
                  }
                  className="w-full aegis-input rounded-xl px-3 py-2 text-xs font-mono"
                />
                {(service === 'steam' || service === 'riot') && username.includes('@') ? (
                  <div className="mt-1.5 p-2 rounded-lg bg-[#FFB52E]/10 border border-[#FFB52E]/30 text-[11px] text-[#FFB52E] flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      {service === 'steam' ? 'Steam' : 'Riot Games'} requires your{' '}
                      <strong>Account Username</strong> to sign in, not your email address.
                    </span>
                  </div>
                ) : (
                  <p className="text-[11px] text-[#6E7FA3] mt-1">
                    {service === 'steam' || service === 'riot'
                      ? 'Enter the exact login username used on the sign-in screen.'
                      : 'Identifier used to sign in to this service.'}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
                  Current Password <span className="text-[#F04472]">*</span>
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter active password..."
                    className="w-full aegis-input rounded-xl pl-3 pr-16 py-2 text-xs font-mono"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {password && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(password);
                          setCopiedPass(true);
                          setTimeout(() => setCopiedPass(false), 1800);
                        }}
                        className="p-1 text-[#6E7FA3] hover:text-[#F3F6FF] rounded"
                        title="Copy password"
                      >
                        {copiedPass ? (
                          <Check className="w-3.5 h-3.5 text-[#12D99B]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="p-1 text-[#6E7FA3] hover:text-[#F3F6FF] rounded"
                      title={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-3.5 h-3.5" />
                      ) : (
                        <Eye className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {password && (
                  <div className="mt-2">
                    <PasswordStrengthIndicator password={password} />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Section 3: Endpoints & Organization */}
          <div className="space-y-3.5 pt-4 border-t border-[#1E2C4F]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#6E7FA3]">
              Service Endpoints &amp; Organization
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
                  Sign-In URL
                </label>
                <div className="relative">
                  <Globe className="w-3.5 h-3.5 text-[#6E7FA3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={loginUrl}
                    onChange={(e) => setLoginUrl(e.target.value)}
                    placeholder="https://example.com/login"
                    className="w-full aegis-input rounded-xl pl-8 pr-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
                  Password Change URL
                </label>
                <div className="relative">
                  <Globe className="w-3.5 h-3.5 text-[#6E7FA3] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={passwordPageUrl}
                    onChange={(e) => setPasswordPageUrl(e.target.value)}
                    placeholder="https://example.com/settings/password"
                    className="w-full aegis-input rounded-xl pl-8 pr-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
                  Vault Folder
                </label>
                <select
                  value={folderId}
                  onChange={(e) => setFolderId(e.target.value)}
                  className="w-full aegis-input rounded-xl px-3 py-2 text-xs"
                >
                  {folders.map((f) => (
                    <option key={f.id} value={f.id} className="bg-[#0E162B] text-[#F3F6FF]">
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
                  Security Tags
                </label>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {tags.map((t) => {
                    const selected = selectedTags.includes(t.id);
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => toggleTag(t.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border flex items-center gap-1.5 transition-all ${
                          selected
                            ? 'bg-[#192440] text-[#F3F6FF] border-[#258BFF]/60 shadow-sm'
                            : 'bg-[#0A1020] text-[#A5B1CE] border-[#1E2C4F] hover:border-[#2C4073]'
                        }`}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: t.color }}
                        />
                        <span>{t.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Notes & Custom Automation Selectors */}
          <div className="space-y-3.5 pt-4 border-t border-[#1E2C4F]">
            <div>
              <label className="block text-xs font-medium text-[#A5B1CE] mb-1.5">
                Encrypted Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional recovery instructions, backup reference notes..."
                className="w-full aegis-input rounded-xl p-3 text-xs resize-none"
              />
            </div>

            {/* Collapsible Custom Selectors */}
            <div className="rounded-xl border border-[#1E2C4F] bg-[#0A1020] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowCustomSelectors(!showCustomSelectors)}
                className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium text-[#A5B1CE] hover:text-[#F3F6FF] transition-colors"
              >
                <span className="flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-[#258BFF]" />
                  <span>Custom CSS Selectors (Optional Override for Custom Websites)</span>
                </span>
                {showCustomSelectors ? (
                  <ChevronUp className="w-4 h-4 text-[#6E7FA3]" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#6E7FA3]" />
                )}
              </button>

              {showCustomSelectors && (
                <div className="p-3.5 border-t border-[#1E2C4F] grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#11182C]/60">
                  <div>
                    <label className="block text-[11px] text-[#A5B1CE] mb-1">
                      Username Input Selector
                    </label>
                    <input
                      type="text"
                      value={usernameSelector}
                      onChange={(e) => setUsernameSelector(e.target.value)}
                      placeholder="input[name='username']"
                      className="w-full aegis-input rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#A5B1CE] mb-1">
                      Current Password Selector
                    </label>
                    <input
                      type="text"
                      value={passwordSelector}
                      onChange={(e) => setPasswordSelector(e.target.value)}
                      placeholder="input[name='current_password']"
                      className="w-full aegis-input rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#A5B1CE] mb-1">
                      New Password Selector
                    </label>
                    <input
                      type="text"
                      value={newPasswordSelector}
                      onChange={(e) => setNewPasswordSelector(e.target.value)}
                      placeholder="input[name='new_password']"
                      className="w-full aegis-input rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#A5B1CE] mb-1">
                      Confirm Password Selector
                    </label>
                    <input
                      type="text"
                      value={confirmPasswordSelector}
                      onChange={(e) => setConfirmPasswordSelector(e.target.value)}
                      placeholder="input[name='confirm_password']"
                      className="w-full aegis-input rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] text-[#A5B1CE] mb-1">
                      Submit / Save Button Selector
                    </label>
                    <input
                      type="text"
                      value={saveButtonSelector}
                      onChange={(e) => setSaveButtonSelector(e.target.value)}
                      placeholder="button[type='submit']"
                      className="w-full aegis-input rounded-lg px-2.5 py-1.5 text-xs font-mono"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-[#1E2C4F] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl aegis-btn-secondary text-xs font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl aegis-btn-primary text-xs font-semibold flex items-center gap-2"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Encrypting...' : account ? 'Save Changes' : 'Add to Vault'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
