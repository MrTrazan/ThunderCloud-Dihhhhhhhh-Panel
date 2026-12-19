import React, { useState } from 'react';
import { RouteComponentProps } from 'react-router';
import { Link } from 'react-router-dom';
import performPasswordReset from '@/api/auth/performPasswordReset';
import { httpErrorToHuman } from '@/api/http';
import LoginFormContainer from '@/components/auth/LoginFormContainer';
import { EyeOffOutlineIcon, EyeOutlineIcon, KeyOutlineIcon } from '@/components/elements/HyperIcons';
import { Actions, useStoreActions } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import { ErrorMessage, Field as FormikField, Formik, FormikHelpers } from 'formik';
import { object, ref, string } from 'yup';

interface Values {
    password: string;
    passwordConfirmation: string;
}

const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '12.5px',
    fontWeight: 600,
    color: 'var(--hp-text-primary)',
    marginBottom: '7px',
};

export default ({ match, location }: RouteComponentProps<{ token: string }>) => {
    const [email, setEmail] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const { clearFlashes, addFlash } = useStoreActions((actions: Actions<ApplicationStore>) => actions.flashes);

    const parsed = new URLSearchParams(location.search);
    if (email.length === 0 && parsed.get('email')) {
        setEmail(parsed.get('email') || '');
    }

    const submit = ({ password, passwordConfirmation }: Values, { setSubmitting }: FormikHelpers<Values>) => {
        clearFlashes();
        performPasswordReset(email, { token: match.params.token, password, passwordConfirmation })
            .then(() => {
                // @ts-expect-error this is valid
                window.location = '/';
            })
            .catch((error) => {
                console.error(error);

                setSubmitting(false);
                addFlash({ type: 'error', title: 'Error', message: httpErrorToHuman(error) });
            });
    };

    return (
        <Formik
            onSubmit={submit}
            initialValues={{
                password: '',
                passwordConfirmation: '',
            }}
            validationSchema={object().shape({
                password: string()
                    .required('A new password is required.')
                    .min(8, 'Your new password should be at least 8 characters in length.'),
                passwordConfirmation: string()
                    .required('Your new password does not match.')
                    // @ts-expect-error this is valid
                    .oneOf([ref('password'), null], 'Your new password does not match.'),
            })}
        >
            {({ isSubmitting }) => (
                <LoginFormContainer
                    icon={<KeyOutlineIcon size={17} />}
                    title={'Reset Password'}
                    subtitle={'Choose a new password for your account'}
                    className={'w-full'}
                >
                    <div>
                        <label htmlFor={'reset-email'} style={labelStyle}>
                            Email
                        </label>
                        <input
                            id={'reset-email'}
                            value={email}
                            disabled
                            style={{
                                width: '100%',
                                height: '42px',
                                padding: '0 13px',
                                fontSize: '13px',
                                opacity: 0.72,
                            }}
                        />
                    </div>

                    <div style={{ marginTop: '16px' }}>
                        <label htmlFor={'reset-password'} style={labelStyle}>
                            New Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <FormikField
                                id={'reset-password'}
                                name={'password'}
                                type={showPass ? 'text' : 'password'}
                                autoComplete={'new-password'}
                                disabled={isSubmitting}
                                style={{ width: '100%', height: '42px', padding: '0 40px 0 13px', fontSize: '13px' }}
                            />
                            <button
                                type={'button'}
                                onClick={() => setShowPass((v) => !v)}
                                aria-label={showPass ? 'Hide password' : 'Show password'}
                                style={{
                                    position: 'absolute',
                                    right: '10px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--hp-primary)',
                                    padding: '4px',
                                }}
                            >
                                {showPass ? <EyeOffOutlineIcon size={16} /> : <EyeOutlineIcon size={16} />}
                            </button>
                        </div>
                        <p style={{ fontSize: '11.5px', color: '#a1a1aa', marginTop: '6px' }}>
                            Passwords must be at least 8 characters in length.
                        </p>
                        <ErrorMessage name={'password'}>
                            {(msg) => (
                                <p style={{ fontSize: '11.5px', color: 'var(--hp-primary)', marginTop: '4px' }}>
                                    {msg}
                                </p>
                            )}
                        </ErrorMessage>
                    </div>

                    <div style={{ marginTop: '16px' }}>
                        <label htmlFor={'reset-password-confirm'} style={labelStyle}>
                            Confirm New Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <FormikField
                                id={'reset-password-confirm'}
                                name={'passwordConfirmation'}
                                type={showConfirm ? 'text' : 'password'}
                                autoComplete={'new-password'}
                                disabled={isSubmitting}
                                style={{ width: '100%', height: '42px', padding: '0 40px 0 13px', fontSize: '13px' }}
                            />
                            <button
                                type={'button'}
                                onClick={() => setShowConfirm((v) => !v)}
                                aria-label={showConfirm ? 'Hide password' : 'Show password'}
                                style={{
                                    position: 'absolute',
                                    right: '10px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                    color: 'var(--hp-primary)',
                                    padding: '4px',
                                }}
                            >
                                {showConfirm ? <EyeOffOutlineIcon size={16} /> : <EyeOutlineIcon size={16} />}
                            </button>
                        </div>
                        <ErrorMessage name={'passwordConfirmation'}>
                            {(msg) => (
                                <p style={{ fontSize: '11.5px', color: 'var(--hp-primary)', marginTop: '4px' }}>
                                    {msg}
                                </p>
                            )}
                        </ErrorMessage>
                    </div>

                    <div style={{ marginTop: '20px' }}>
                        <button
                            type={'submit'}
                            disabled={isSubmitting}
                            className={'hp-btn-primary'}
                            style={{ width: '100%', height: '42px', fontSize: '13.5px' }}
                        >
                            {isSubmitting ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
                        <Link
                            to={'/auth/login'}
                            className={'hp-btn-dark'}
                            style={{ padding: '8px 18px', fontSize: '12px' }}
                        >
                            Return to Login
                        </Link>
                    </div>
                </LoginFormContainer>
            )}
        </Formik>
    );
};
