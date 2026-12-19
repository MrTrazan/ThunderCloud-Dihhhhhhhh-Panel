import React, { useEffect } from 'react';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import { NotFound } from '@/components/elements/ScreenBlock';
import Spinner from '@/components/elements/Spinner';

/**
 * Theme customization is restricted strictly to the Admin Panel (/admin/theme) for rootAdmin users.
 */
export default () => {
    const rootAdmin = useStoreState((state: ApplicationStore) => Boolean(state.user.data?.rootAdmin));

    useEffect(() => {
        if (rootAdmin) {
            window.location.replace('/admin/theme');
        }
    }, [rootAdmin]);

    if (!rootAdmin) {
        return <NotFound />;
    }

    return <Spinner centered />;
};
