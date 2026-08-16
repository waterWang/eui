/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0 and the Server Side Public License, v 1; you may not use this file except
 * in compliance with, at your election, the Elastic License 2.0 or the Server
 * Side Public License, v 1.
 */

import React, { useEffect, useRef, useState, useCallback, ReactNode } from 'react';

export interface EuiDelayRenderProps {
  delay: number;
  children?: ReactNode;
}

export const EuiDelayRender = ({ delay = 500, children }: EuiDelayRenderProps) => {
  const toBeDelayed = useRef(true);
  const delayID = useRef<number | undefined>();
  const wasTimerFired = useRef(false);
  const [, forceUpdate] = useState(0);

  const stopDelaying = useCallback(() => {
    window.clearTimeout(delayID.current);
    toBeDelayed.current = false;
    wasTimerFired.current = true;
    forceUpdate((n) => n + 1);
  }, []);

  const startDelaying = useCallback(() => {
    window.clearTimeout(delayID.current);
    toBeDelayed.current = true;
    delayID.current = window.setTimeout(stopDelaying, delay);
  }, [delay, stopDelaying]);

  // componentDidMount — start the initial delay
  useEffect(() => {
    startDelaying();
    return () => {
      window.clearTimeout(delayID.current);
    };
  }, [startDelaying]);

  // shouldComponentUpdate + componentDidUpdate combined
  // - If the timer just fired (wasTimerFired): set toBeDelayed back to true (componentDidUpdate)
  // - If toBeDelayed is true (external re-render while delayed): restart the timer
  useEffect(() => {
    if (wasTimerFired.current) {
      wasTimerFired.current = false;
      toBeDelayed.current = true;
    } else if (toBeDelayed.current) {
      startDelaying();
    }
  });

  return !toBeDelayed.current ? <>{children}</> : null;
};