export function useUploadedPhoto() {
  const url = useState("uploaded-photo-url", () => "");
  const name = useState("uploaded-photo-name", () => "");
  const file = useState<File | null>("uploaded-photo-file", () => null);

  function setPhoto(next: File) {
    if (url.value) {
      URL.revokeObjectURL(url.value);
    }
    url.value = URL.createObjectURL(next);
    name.value = next.name;
    file.value = next;
  }

  function clearPhoto() {
    if (url.value) {
      URL.revokeObjectURL(url.value);
    }
    url.value = "";
    name.value = "";
    file.value = null;
  }

  return { url, name, file, setPhoto, clearPhoto };
}
