import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { KeyOutlineIcon } from '@/components/elements/HyperIcons';
import requestPasswordResetEmail from '@/api/auth/requestPasswordResetEmail';
import { httpErrorToHuman } from '@/api/http';
import LoginFormContainer from '@/components/auth/LoginFormContainer';
import { useStoreState } from 'easy-peasy';
import { ErrorMessage, Field as FormikField, Formik, FormikHelpers } from 'formik';
import { object, string } from 'yup';
import Reaptcha from 'reaptcha';
import useFlash from '@/plugins/useFlash';

interface Values {
    email: string;
}

export default () => {
    const ref = useRef<Reaptcha>(null);
    const [token, setToken] = useState('');

    const { clearFlashes, addFlash } = useFlash();
    const { enabled: recaptchaEnabled, siteKey } = useStoreState((state) => state.settings.data!.recaptcha);

    useEffect(() => {
        clearFlashes();
    }, []);

    const handleSubmission = ({ email }: Values, { setSubmitting, resetForm }: FormikHelpers<Values>) => {
        clearFlashes();

        if (recaptchaEnabled && !token) {
            ref.current!.execute().catch((error) => {
                console.error(error);
                setSubmitting(false);
                addFlash({ type: 'error', title: 'Error', message: httpErrorToHuman(error) });
            });
            return;
        }

        requestPasswordResetEmail(email, token)
            .then((response) => {
                resetForm();
                addFlash({ type: 'success', title: 'Success', message: response });
            })
            .catch((error) => {
                console.error(error);
                addFlash({ type: 'error', title: 'Error', message: httpErrorToHuman(error) });
            })
            .then(() => {
                setToken('');
                if (ref.current) ref.current.reset();
                setSubmitting(false);
            });
    };

    return (
        <Formik
            onSubmit={handleSubmission}
            initialValues={{ email: '' }}
            validationSchema={object().shape({
                email: string()
                    .email('A valid email address must be provided to continue.')
                    .required('A valid email address must be provided to continue.'),
            })}
        >
            {({ isSubmitting, setSubmitting, submitForm }) => (
                <LoginFormContainer
                    icon={<KeyOutlineIcon size={17} />}
                    title={'Request Password Reset'}
                    subtitle={'Enter your email to reset your password'}
                    className={'w-full'}
                >
                    <div>
                        <label
                            htmlFor={'email'}
                            style={{
                                display: 'block',
                                fontSize: '12.5px',
                                fontWeight: 600,
                                color: 'var(--hp-text-primary)',
                                marginBottom: '7px',
                            }}
                        >
                            Email
                        </label>
                        <FormikField
                            id={'email'}
                            name={'email'}
                            type={'email'}
                            autoComplete={'email'}
                            disabled={isSubmitting}
                            style={{
                                width: '100%',
                                height: '42px',
                                padding: '0 13px',
                                fontSize: '13px',
                            }}
                        />
                        <p style={{ fontSize: '11.5px', color: '#a1a1aa', marginTop: '7px', lineHeight: 1.45 }}>
                            Enter your account email address to receive instructions on resetting your password.
                        </p>
                        <ErrorMessage name={'email'}>
                            {(msg) => (
                                <p style={{ fontSize: '11.5px', color: 'var(--hp-primary)', marginTop: '5px' }}>{msg}</p>
                            )}
                        </ErrorMessage>
                    </div>

                    {recaptchaEnabled &&
                        createPortal(
                            <Reaptcha
                                ref={ref}
                                size={'invisible'}
                                sitekey={siteKey || '_invalid_key'}
                                onVerify={(response) => {
                                    setToken(response);
                                    submitForm();
                                }}
                                onExpire={() => {
                                    setSubmitting(false);
                                    setToken('');
                                }}
                            />,
                            document.body
                        )}

                    <div style={{ marginTop: '18px' }}>
                        <button
                            type={'submit'}
                            disabled={isSubmitting}
                            className={'hp-btn-primary'}
                            style={{ width: '100%', height: '42px', fontSize: '13.5px' }}
                        >
                            {isSubmitting ? 'Sending...' : 'Send Email'}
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
