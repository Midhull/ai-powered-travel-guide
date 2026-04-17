export interface SystemSettings {
    maintenanceMode: boolean;
    aiGenerationV2: boolean;
    userRegistrations: boolean;
    liveSafetyFeed: boolean;
}

const DEFAULT_SETTINGS: SystemSettings = {
    maintenanceMode: false,
    aiGenerationV2: true,
    userRegistrations: true,
    liveSafetyFeed: true,
};

export const getSystemSettings = (): SystemSettings => {
    const stored = localStorage.getItem("horizon_system_settings");
    if (!stored) return DEFAULT_SETTINGS;
    try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    } catch {
        return DEFAULT_SETTINGS;
    }
};

export const setSystemSettings = (settings: Partial<SystemSettings>) => {
    const current = getSystemSettings();
    const updated = { ...current, ...settings };
    localStorage.setItem("horizon_system_settings", JSON.stringify(updated));
    return updated;
};
