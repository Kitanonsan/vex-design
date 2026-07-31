// Resolves a component's stored image into a displayable source
// (data URI) via Electron IPC. The stored image path is relative,
// so it must be resolved at runtime before it can be shown in <img>.
export async function getComponentImagePath(
  configurationId: string,
  componentId: string,
): Promise<string | null> {
  const path = await window.electron.invoke("get-image-path", {
    configurationId,
    componentId,
  });
  return path as string | null;
}
