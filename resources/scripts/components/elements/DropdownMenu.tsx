import React, { createRef } from 'react';
import { createPortal } from 'react-dom';
import styled from 'styled-components/macro';
import Fade from '@/components/elements/Fade';

interface Props {
    children: React.ReactNode;
    renderToggle: (onClick: (e: React.MouseEvent<any, MouseEvent>) => void) => React.ReactChild;
}

export const DropdownButtonRow = styled.button<{ danger?: boolean }>`
    width: 100%;
    padding: 9px 11px;
    display: flex;
    align-items: center;
    gap: 10px;
    border-radius: 8px;
    border: none;
    background: transparent;
    color: ${(props) => (props.danger ? '#f87171' : '#e4e4e7')};
    font-size: 14.5px;
    font-weight: 450;
    text-align: left;
    cursor: pointer;
    transition: background-color 140ms ease, color 140ms ease;

    &:hover {
        background-color: ${(props) =>
            props.danger ? 'rgba(239, 68, 68, 0.14)' : 'rgba(var(--hp-primary-rgb), 0.14)'};
        color: ${(props) => (props.danger ? '#fca5a5' : '#ffffff')};
    }
`;

interface State {
    posX: number;
    posY: number;
    visible: boolean;
}

class DropdownMenu extends React.PureComponent<Props, State> {
    menu = createRef<HTMLDivElement>();

    state: State = {
        posX: 0,
        posY: 0,
        visible: false,
    };

    componentWillUnmount() {
        this.removeListeners();
    }

    componentDidUpdate(_prevProps: Readonly<Props>, prevState: Readonly<State>) {
        const menu = this.menu.current;

        if (this.state.visible && !prevState.visible && menu) {
            document.addEventListener('click', this.windowListener);
            document.addEventListener('contextmenu', this.contextMenuListener);
            document.addEventListener('keydown', this.keyListener);
            window.addEventListener('scroll', this.dismissListener, true);
            window.addEventListener('resize', this.dismissListener);
            this.positionMenu(menu);
        } else if (this.state.visible && menu) {
            this.positionMenu(menu);
        }

        if (!this.state.visible && prevState.visible) {
            this.removeListeners();
        }
    }

    positionMenu = (menu: HTMLDivElement) => {
        const pad = 10;
        const w = menu.offsetWidth || 198;
        const h = menu.offsetHeight || 220;
        let left = Math.round(this.state.posX - w);
        if (left < pad) left = Math.min(Math.round(this.state.posX), window.innerWidth - w - pad);
        if (left + w > window.innerWidth - pad) left = Math.max(pad, window.innerWidth - w - pad);

        let top = Math.round(this.state.posY + 6);
        if (top + h > window.innerHeight - pad) {
            top = Math.max(pad, Math.round(this.state.posY - h - 6));
        }

        menu.style.left = `${left}px`;
        menu.style.top = `${top}px`;
    };

    removeListeners = () => {
        document.removeEventListener('click', this.windowListener);
        document.removeEventListener('contextmenu', this.contextMenuListener);
        document.removeEventListener('keydown', this.keyListener);
        window.removeEventListener('scroll', this.dismissListener, true);
        window.removeEventListener('resize', this.dismissListener);
    };

    onClickHandler = (e: React.MouseEvent<any, MouseEvent>) => {
        e.preventDefault();
        e.stopPropagation();
        const rect = (e.currentTarget as HTMLElement | null)?.getBoundingClientRect();
        const x = rect ? rect.right : e.clientX;
        const y = rect ? rect.bottom : e.clientY;
        this.triggerMenu(x, y);
    };

    dismissListener = () => this.setState({ visible: false });

    keyListener = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            this.setState({ visible: false });
        }
    };

    contextMenuListener = () => this.setState({ visible: false });

    windowListener = (e: MouseEvent) => {
        const menu = this.menu.current;

        if (e.button === 2 || !this.state.visible || !menu) {
            return;
        }

        if (e.target === menu || menu.contains(e.target as Node)) {
            return;
        }

        this.setState({ visible: false });
    };

    triggerMenu = (posX: number | { x: number; y: number }, posY?: number) => {
        const x = typeof posX === 'object' ? posX.x : posX;
        const y = typeof posX === 'object' ? posX.y : posY ?? 0;
        this.setState((s) => ({
            posX: !s.visible ? x : s.posX,
            posY: !s.visible ? y : s.posY,
            visible: !s.visible,
        }));
    };

    render() {
        const portal =
            typeof document !== 'undefined'
                ? createPortal(
                      <Fade timeout={140} in={this.state.visible} unmountOnExit>
                          <div
                              ref={this.menu}
                              onClick={(e) => {
                                  e.stopPropagation();
                                  this.setState({ visible: false });
                              }}
                              style={{
                                  position: 'fixed',
                                  width: '13.5rem',
                                  backgroundColor: '#131214',
                                  border: '1px solid rgba(255, 255, 255, 0.11)',
                                  borderRadius: '12px',
                                  padding: '6px',
                                  boxShadow: '0 22px 54px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(255, 255, 255, 0.03)',
                                  backdropFilter: 'blur(16px)',
                                  WebkitBackdropFilter: 'blur(16px)',
                                  zIndex: 9999,
                              }}
                          >
                              {this.props.children}
                          </div>
                      </Fade>,
                      document.body
                  )
                : null;

        return (
            <div>
                {this.props.renderToggle(this.onClickHandler)}
                {portal}
            </div>
        );
    }
}

export default DropdownMenu;
