export const environment: {
  production: boolean;
  devOnly?: { forceZeroDashboard?: boolean };
} = {
  production: true,
  // prod shouldn't enable dev toggles, but include the key for safety
  devOnly: { forceZeroDashboard: false }
};