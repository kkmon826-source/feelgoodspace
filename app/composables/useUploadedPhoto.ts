export function useUploadedPhoto() {
  const url = useState("uploaded-photo-url", () => "");
  const name = useState("uploaded-photo-name", () => "");

  function setPhoto(file: File) {
    if (url.value) {
      URL.revokeObjectURL(url.value);
    }
    url.value = URL.createObjectURL(file);
    name.value = file.name;
  }

  return { url, name, setPhoto };
}
