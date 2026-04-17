import { useState } from 'react';

function SecretLetter() {
  const [open, setOpen] = useState(false);

  return (
    <section className={`secret-letter glass-panel ${open ? 'open' : ''}`}>
      <button className="secret-toggle" onClick={() => setOpen((value) => !value)}>
        <span className="envelope-icon">💌</span>
        <div>
          <span className="section-kicker">给 Carrie 的悄悄话</span>
          <strong>{open ? '轻轻收起这封小信' : '点开看看我想对你说的话'}</strong>
        </div>
      </button>

      {open && (
        <div className="letter-body">
          <p>
            Carrie，生日快乐。
            <br />
            我知道你不是缺礼物的人，
            你值得的从来不是某一个东西，
            而是被记得、被照顾、被放在心上。
          </p>
          <p>
            所以我做了这个小小的网页，
            想让你在点开它的时候，能感觉到：
            今天有人很开心地在把你放在心上。
          </p>
          <p>
            希望新一岁的你，开心一点，轻松一点，
            也希望我能继续在你身边，多陪你一点。
          </p>
          <p className="letter-closing">今天是生日限定，但喜欢你不是。</p>
        </div>
      )}
    </section>
  );
}

export default SecretLetter;
