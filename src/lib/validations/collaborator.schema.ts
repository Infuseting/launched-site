import { v } from './validator';

export const addCollaboratorSchema = v.object({
  discordId: v.string().trim().min(17, 'Sélectionnez un compte Discord.').max(20),
});
