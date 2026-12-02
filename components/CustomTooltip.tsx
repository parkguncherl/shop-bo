// C:\work\shop-frontend\components\CustomTooltip.tsx

import { ITooltipParams } from 'ag-grid-community';
import styles from './CustomTooltip.module.scss';

type Props = ITooltipParams;

export default function CustomTooltip(props: Props & { color: string }) {
  return (
    <div className={styles.custom_tooltip}>
      <span className={'name'}>{props.value}</span>
    </div>
  );
}
