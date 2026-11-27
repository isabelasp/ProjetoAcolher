export interface FamilyRegistration {
  primaryContact: string;
  kinship: string;
  phone: string;
  email: string;
  supportNetwork: string[];
  communicationPreferences: {
    routineAlerts: boolean;
    shareReports: boolean;
    soundNotifications: boolean;
  };
  observations: string;
}
export interface FamilyProfile extends FamilyRegistration {
  id: string;
  createdAt: string;
}
