export interface ChildRegistration {
  name: string;
  birthDate: string;
  responsible: string;
  supportLevel: string;
  interests: string[];
  sensorySensitivities: string[];
  observations: string;
}
export interface ChildProfile extends ChildRegistration {
  id: string;
  createdAt: string;
}
