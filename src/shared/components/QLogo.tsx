import { Image } from 'react-native';

const roundedSource = require('../../../assets/q-logo-rounded.png');
const markSource = require('../../../assets/q-logo-mark.png');

export function QLogo({ size = 44 }: { size?: number }) {
  return (
    <Image resizeMode="contain" source={roundedSource} style={{ width: size, height: size }} />
  );
}

export function QLogoMark({ size = 24 }: { size?: number }) {
  return <Image resizeMode="contain" source={markSource} style={{ width: size, height: size }} />;
}
