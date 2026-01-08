import { TestBed } from '@angular/core/testing';

import { ChatSignalr } from './chat-signalr';

describe('ChatSignalr', () => {
  let service: ChatSignalr;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ChatSignalr);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
