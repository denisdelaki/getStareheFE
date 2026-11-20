export function hasAnyRole(
  requiredRoles: readonly string[],
  currentRoles: readonly string[],
): boolean {
  return requiredRoles.some((role) => currentRoles.includes(role));
}

export function hasAllPermissions(
  requiredPermissions: readonly string[],
  currentPermissions: readonly string[],
): boolean {
  return requiredPermissions.every((permission) =>
    currentPermissions.includes(permission),
  );
}
