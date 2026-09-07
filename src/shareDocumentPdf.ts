import {Image, Platform, Share} from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';

const DOCUMENT_PDF = require('./assets/viyskovo-oblikovyi-document.pdf');
const FILE_NAME = 'Військово-обліковий документ.pdf';

/** Copies the bundled PDF into the cache and returns an absolute file path. */
export async function materializeDocumentPdf(): Promise<string> {
  const asset = Image.resolveAssetSource(DOCUMENT_PDF);
  if (!asset?.uri) {
    throw new Error('PDF asset is missing');
  }

  const dest = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/${FILE_NAME}`;
  const exists = await ReactNativeBlobUtil.fs.exists(dest);
  if (exists) {
    await ReactNativeBlobUtil.fs.unlink(dest);
  }

  await ReactNativeBlobUtil.config({
    fileCache: true,
    path: dest,
  }).fetch('GET', asset.uri);

  return dest;
}

/** Opens the native PDF viewer (Android) or shares the file as fallback. */
export async function shareDocumentPdf() {
  const path = await materializeDocumentPdf();
  const fileUrl = path.startsWith('file://') ? path : `file://${path}`;

  if (Platform.OS === 'ios') {
    await Share.share({
      url: fileUrl,
      title: FILE_NAME,
    });
    return;
  }

  try {
    await ReactNativeBlobUtil.android.actionViewIntent(path, 'application/pdf');
  } catch {
    await Share.share({
      message: fileUrl,
      title: FILE_NAME,
      subject: FILE_NAME,
    });
  }
}
