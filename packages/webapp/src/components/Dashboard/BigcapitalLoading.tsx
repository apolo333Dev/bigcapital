import classNames from 'classnames';
import React from 'react';
import { BigcapitalAlt } from '@/components/Icons/BigcapitalAlt';
import { useIsDarkMode } from '@/hooks/useDarkMode';

import '@/style/components/BigcapitalLoading.scss';

interface BigcapitalLoadingProps {
  className?: string;
}

/**
 * Renders the white-label splash loading screen with the minimalist gold brand mark.
 */
export default function BigcapitalLoading({
  className,
}: BigcapitalLoadingProps) {
  const isDarkmode = useIsDarkMode();

  return (
    <div className={classNames('bigcapital-loading', className)}>
      <div className="center">
        <BigcapitalAlt
          height={38}
          width={248}
          color={isDarkmode ? '#F5F3EE' : '#1E242B'}
          className="bigcapital-logo"
        />
      </div>
    </div>
  );
}
