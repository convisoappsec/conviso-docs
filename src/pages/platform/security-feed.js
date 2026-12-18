import React from 'react';
import { Redirect } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';

export default function SecurityFeedRedirect() {
  return <Redirect to={useBaseUrl('/platform/appsec-ai-agent')} />;
}
