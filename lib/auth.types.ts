/** Public user shape returned to the existing banking UI. */
export type AuthUserView = {
  preview?: boolean;
  $id: string;
  userId: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
};
