import React from 'react';
import { Redirect } from '@docusaurus/router';
import useBaseUrl from '@docusaurus/useBaseUrl';

export default function UserManagementRedirect() {
  return <Redirect to={useBaseUrl('/platform/user-management')} />;
}
